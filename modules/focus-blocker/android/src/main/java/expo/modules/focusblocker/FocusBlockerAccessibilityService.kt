package expo.modules.focusblocker

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.widget.LinearLayout
import android.widget.TextView

class FocusBlockerAccessibilityService : AccessibilityService() {
  companion object {
    /**
     * Interval pemeriksaan ulang daftar pantau. Menangani deadline yang baru
     * terlewati tengah malam dan perubahan status yang masuk saat layanan
     * sedang berjalan, tanpa menunggu pengguna berpindah aplikasi.
     */
    private const val RECONCILE_INTERVAL_MS = 30_000L
  }

  private val mainHandler = Handler(Looper.getMainLooper())
  private var overlay: LinearLayout? = null
  private var overlayTitle: TextView? = null
  private var overlayBody: TextView? = null
  private var overlayTasks: LinearLayout? = null
  private var overlayReason: TextView? = null
  private var overlayAction: TextView? = null
  private var renderedSignature: String? = null
  private var expiryCallback: Runnable? = null
  private var reconcileCallback: Runnable? = null

  /**
   * Paket aplikasi yang terakhir kali menjadi jendela aktif. Disimpan agar
   * kunci yang baru aktif — misalnya tepat tengah malam sementara pengguna
   * sedang membuka Instagram — langsung menutup aplikasi tersebut tanpa
   * menunggu pengguna berpindah aplikasi lebih dulu.
   */
  private var foregroundPackage: String? = null

  /**
   * Mencegah rekursi: `reconcile` menulis SharedPreferences, dan penulisan itu
   * memicu listener di bawah. Tanpa penjaga ini, penyegaran status akan
   * memanggil dirinya sendiri tanpa henti.
   */
  private var refreshing = false

  private val preferencesListener =
    android.content.SharedPreferences.OnSharedPreferenceChangeListener { _, _ ->
      if (refreshing) return@OnSharedPreferenceChangeListener
      mainHandler.post { refreshState() }
    }

  override fun onServiceConnected() {
    super.onServiceConnected()
    FocusBlockerState.preferences(this)
      .registerOnSharedPreferenceChangeListener(preferencesListener)

    // Meminta filter tombol agar layanan dapat menelan tombol back selama
    // overlay kunci tampil. Tanpa ini kunci bisa ditutup dengan tombol back.
    serviceInfo = (serviceInfo ?: AccessibilityServiceInfo()).apply {
      flags = flags or AccessibilityServiceInfo.FLAG_REQUEST_FILTER_KEY_EVENTS
    }

    refreshState()
    scheduleReconcile()
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return

    val eventPackage = event.packageName?.toString() ?: return
    val className = event.className?.toString().orEmpty()

    // Overlay kunci milik layanan ini ikut memicu event perubahan jendela.
    // Event seperti itu bukan perpindahan aplikasi oleh pengguna, sehingga
    // harus diabaikan. Bila dianggap sebagai aplikasi lain, kunci akan dilepas
    // lalu dipasang lagi terus-menerus — itulah kedipan yang terlihat di layar.
    if (eventPackage == packageName && !className.contains("Activity")) {
      return
    }

    // Saat aplikasi TugasIn sendiri benar-benar dibuka (kelas Activity), kunci
    // harus dilapaskan agar pengguna dapat menyelesaikan tugasnya.
    foregroundPackage = eventPackage
    syncOverlay()
  }

  /**
   * Menelan tombol back selama overlay kunci tampil sehingga kunci tidak bisa
   * ditutup dari aplikasi yang diblokir maupun dari layar kunci TugasIn.
   */
  override fun onKeyEvent(event: KeyEvent?): Boolean {
    if (event == null) return false
    if (event.keyCode != KeyEvent.KEYCODE_BACK) return false
    // Hanya menahan saat kunci benar-benar sedang menutupi layar.
    return overlay != null
  }

  override fun onInterrupt() {
    // Interupsi bukan alasan melepas kunci. Cukup selaraskan ulang agar overlay
    // tidak berkedip hilang-muncul saat sistem menjeda layanan sesaat.
    refreshState()
  }

  override fun onDestroy() {
    FocusBlockerState.preferences(this)
      .unregisterOnSharedPreferenceChangeListener(preferencesListener)
    expiryCallback?.let(mainHandler::removeCallbacks)
    reconcileCallback?.let(mainHandler::removeCallbacks)
    hideOverlay()
    super.onDestroy()
  }

  /**
   * Menyegarkan lapis kunci paksa dari daftar pantau, lalu memperbarui overlay
   * dan jadwal kedaluwarsa timer.
   */
  private fun refreshState() {
    if (refreshing) return
    refreshing = true
    try {
      FocusBlockerState.reconcile(this)
      refreshExpiry()
      syncOverlay()
    } finally {
      refreshing = false
    }
  }

  /**
   * Menyelaraskan overlay dengan paket yang sedang terbuka dan sesi terkini.
   *
   * Dipanggil saat perpindahan jendela dan setiap rekonsiliasi berkala. Karena
   * pembaruan dari JavaScript hanya menulis SharedPreferences, penyelarasan di
   * sini membuat kunci yang baru aktif tetap menutup aplikasi yang sudah
   * terbuka, bukan hanya aplikasi yang dibuka setelah kunci aktif.
   */
  private fun syncOverlay() {
    val session = FocusBlockerState.getSession(this)
    if (session["active"] != true) {
      hideOverlay()
      return
    }

    @Suppress("UNCHECKED_CAST")
    val blockedPackages = (session["packages"] as? List<String>).orEmpty()
    val currentPackage = foregroundPackage
    // Jangan pernah menampilkan overlay di atas TugasIn sendiri; layar kunci
    // aplikasi harus tetap bisa dipakai untuk menyelesaikan tugas.
    if (currentPackage != null
      && currentPackage != packageName
      && blockedPackages.contains(currentPackage)
    ) {
      showOverlay(session)
    } else {
      hideOverlay()
    }
  }

  private fun scheduleReconcile() {
    reconcileCallback?.let(mainHandler::removeCallbacks)
    reconcileCallback = Runnable {
      refreshState()
      scheduleReconcile()
    }
    mainHandler.postDelayed(reconcileCallback!!, RECONCILE_INTERVAL_MS)
  }

  private fun refreshExpiry() {
    expiryCallback?.let(mainHandler::removeCallbacks)
    expiryCallback = null

    val session = FocusBlockerState.getSession(this)
    val mode = session["mode"] as? String

    // Kunci paksa tidak memiliki waktu kedaluwarsa. Selama daftar pantau masih
    // memuat tugas terlambat, blokir harus bertahan tanpa batas waktu dan tidak
    // boleh dijadwalkan berhenti oleh timer mana pun.
    if (mode == FocusBlockerState.MODE_LOCKED) return

    if (session["active"] != true) {
      if (FocusBlockerState.isTimerExpired(this)) FocusBlockerState.stopTimer(this)
      hideOverlay()
      return
    }

    val expiresAt = session["expiresAt"] as Double
    val delay = (expiresAt - System.currentTimeMillis()).toLong().coerceAtLeast(0L)
    expiryCallback = Runnable {
      FocusBlockerState.stopTimer(this)
      refreshState()
    }
    mainHandler.postDelayed(expiryCallback!!, delay)
  }

  /**
   * Menampilkan atau memperbarui overlay.
   *
   * View yang sudah ada diperbarui di tempat, bukan dilepas lalu dipasang ulang.
   * Membangun ulang view pada setiap rekonsiliasi (interval 30 detik dan setiap
   * perubahan status) membuat layar tampak berkedip, jadi hanya teks yang
   * berubah yang ditulis ulang.
   */
  private fun showOverlay(session: Map<String, Any>) {
    val mode = session["mode"] as? String
    @Suppress("UNCHECKED_CAST")
    val titles = (session["titles"] as? List<String>).orEmpty()
    val reason = session["reason"] as? String ?: ""
    val isLocked = mode == FocusBlockerState.MODE_LOCKED

    if (overlay == null) {
      buildOverlay()
    }

    val signature = "$isLocked|$reason|${titles.joinToString("|")}"
    if (renderedSignature == signature) return
    renderedSignature = signature

    overlayTitle?.text = if (isLocked) "Mode fokus terkunci" else "Mode fokus aktif"
    overlayBody?.text = if (isLocked) {
      "Aplikasi ini diblokir karena tugas kelompokmu melewati deadline. " +
        "Selesaikan tugas lalu tunggu persetujuan pembuat proyek."
    } else {
      "Aplikasi ini dipilih untuk diblokir selama sesi fokus. " +
        "Selesaikan sesi di TugasIn untuk membukanya kembali."
    }

    overlayReason?.apply {
      text = if (isLocked) {
        reason.ifBlank { "Tugas kelompokmu sudah melewati deadline." }
      } else {
        ""
      }
      visibility = if (isLocked) View.VISIBLE else View.GONE
    }

    overlayTasks?.let { box ->
      box.removeAllViews()
      box.visibility = if (isLocked && titles.isNotEmpty()) View.VISIBLE else View.GONE
      if (isLocked && titles.isNotEmpty()) {
        titles.take(3).forEach { title ->
          box.addView(TextView(this).apply {
            text = "• $title"
            textSize = 14f
            setTextColor(Color.rgb(214, 221, 255))
            setLineSpacing(dp(4).toFloat(), 1f)
            setPadding(0, dp(3), 0, dp(3))
          })
        }
        if (titles.size > 3) {
          box.addView(TextView(this).apply {
            text = "+${titles.size - 3} tugas lain"
            textSize = 13f
            setTextColor(Color.rgb(150, 160, 200))
            setPadding(0, dp(6), 0, 0)
          })
        }
      }
    }

    overlayAction?.apply {
      text = if (isLocked) "Buka TugasIn" else "Kembali ke beranda"
      setOnClickListener {
        if (isLocked) {
          openTugasIn()
        } else {
          performGlobalAction(GLOBAL_ACTION_HOME)
        }
      }
    }
  }

  private fun buildOverlay() {
    val content = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(28), dp(28), dp(28), dp(28))
      background = GradientDrawable().apply {
        setColor(Color.rgb(20, 25, 45))
        cornerRadius = dp(26).toFloat()
      }
    }

    overlayTitle = TextView(this).apply {
      textSize = 25f
      setTextColor(Color.WHITE)
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
    }
    content.addView(overlayTitle)

    overlayBody = TextView(this).apply {
      textSize = 16f
      setTextColor(Color.rgb(220, 225, 240))
      gravity = Gravity.CENTER
      setLineSpacing(dp(5).toFloat(), 1f)
      setPadding(0, dp(16), 0, dp(14))
    }
    content.addView(overlayBody)

    overlayTasks = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setPadding(dp(16), dp(14), dp(16), dp(14))
      background = GradientDrawable().apply {
        setColor(Color.rgb(34, 41, 68))
        cornerRadius = dp(16).toFloat()
      }
    }
    content.addView(overlayTasks)

    overlayReason = TextView(this).apply {
      textSize = 13f
      setTextColor(Color.rgb(170, 180, 215))
      gravity = Gravity.CENTER
      setLineSpacing(dp(4).toFloat(), 1f)
      setPadding(0, dp(14), 0, 0)
    }
    content.addView(overlayReason)

    overlayAction = TextView(this).apply {
      textSize = 15f
      typeface = Typeface.DEFAULT_BOLD
      setTextColor(Color.WHITE)
      gravity = Gravity.CENTER
      setPadding(dp(22), dp(14), dp(22), dp(14))
      background = GradientDrawable().apply {
        setColor(Color.rgb(83, 109, 254))
        cornerRadius = dp(14).toFloat()
      }
    }
    content.addView(overlayAction)

    val parameters = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
        or WindowManager.LayoutParams.FLAG_LAYOUT_INSET_DECOR,
      android.graphics.PixelFormat.TRANSLUCENT
    ).apply {
      gravity = Gravity.CENTER
    }

    try {
      (getSystemService(WINDOW_SERVICE) as WindowManager).addView(content, parameters)
      overlay = content
    } catch (error: Exception) {
      // Jangan biarkan kegagalan memasang overlay menghentikan layanan.
      overlay = null
    }
  }

  private fun openTugasIn() {
    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
    if (launchIntent == null) {
      performGlobalAction(GLOBAL_ACTION_HOME)
      return
    }
    launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    startActivity(launchIntent)
  }

  private fun hideOverlay() {
    val currentOverlay = overlay ?: return
    renderedSignature = null
    try {
      (getSystemService(WINDOW_SERVICE) as WindowManager).removeView(currentOverlay)
    } catch (error: IllegalArgumentException) {
      // View sudah dilepas oleh sistem; abaikan agar layanan tidak berhenti.
    }
    overlay = null
    overlayTitle = null
    overlayBody = null
    overlayTasks = null
    overlayReason = null
    overlayAction = null
  }

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()
}
