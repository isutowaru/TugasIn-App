package expo.modules.focusblocker

import android.accessibilityservice.AccessibilityService
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.widget.LinearLayout
import android.widget.TextView

class FocusBlockerAccessibilityService : AccessibilityService() {
  private val mainHandler = Handler(Looper.getMainLooper())
  private var overlay: View? = null
  private var expiryCallback: Runnable? = null
  private val preferencesListener =
    android.content.SharedPreferences.OnSharedPreferenceChangeListener { _, _ ->
      mainHandler.post { refreshExpiry() }
    }

  override fun onServiceConnected() {
    super.onServiceConnected()
    FocusBlockerState.preferences(this)
      .registerOnSharedPreferenceChangeListener(preferencesListener)
    refreshExpiry()
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return

    val currentPackage = event.packageName?.toString()
    val session = FocusBlockerState.getSession(this)
    if (session["active"] != true) {
      if (FocusBlockerState.isExpired(this)) FocusBlockerState.stop(this)
      hideOverlay()
      return
    }

    @Suppress("UNCHECKED_CAST")
    val blockedPackages = session["packages"] as List<String>
    if (currentPackage != null && blockedPackages.contains(currentPackage)) {
      showOverlay()
    } else {
      hideOverlay()
    }
    refreshExpiry()
  }

  override fun onInterrupt() {
    hideOverlay()
  }

  override fun onDestroy() {
    FocusBlockerState.preferences(this)
      .unregisterOnSharedPreferenceChangeListener(preferencesListener)
    expiryCallback?.let(mainHandler::removeCallbacks)
    hideOverlay()
    super.onDestroy()
  }

  private fun refreshExpiry() {
    expiryCallback?.let(mainHandler::removeCallbacks)
    expiryCallback = null

    val session = FocusBlockerState.getSession(this)
    if (session["active"] != true) {
      if (FocusBlockerState.isExpired(this)) FocusBlockerState.stop(this)
      hideOverlay()
      return
    }

    val expiresAt = session["expiresAt"] as Double
    val delay = (expiresAt - System.currentTimeMillis()).toLong().coerceAtLeast(0L)
    expiryCallback = Runnable {
      FocusBlockerState.stop(this)
      hideOverlay()
    }
    mainHandler.postDelayed(expiryCallback!!, delay)
  }

  private fun showOverlay() {
    if (overlay != null) return

    val content = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(28), dp(28), dp(28), dp(28))
      background = GradientDrawable().apply {
        setColor(Color.rgb(20, 25, 45))
        cornerRadius = dp(26).toFloat()
      }
    }
    content.addView(TextView(this).apply {
      text = "Mode fokus aktif"
      textSize = 25f
      setTextColor(Color.WHITE)
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
    })
    content.addView(TextView(this).apply {
      text = "Aplikasi ini dipilih untuk diblokir selama sesi fokus. Selesaikan sesi di TugasIn untuk membukanya kembali."
      textSize = 16f
      setTextColor(Color.rgb(220, 225, 240))
      gravity = Gravity.CENTER
      setLineSpacing(dp(5).toFloat(), 1f)
      setPadding(0, dp(16), 0, dp(26))
    })
    content.addView(TextView(this).apply {
      text = "Kembali ke beranda"
      textSize = 15f
      typeface = Typeface.DEFAULT_BOLD
      setTextColor(Color.WHITE)
      gravity = Gravity.CENTER
      setPadding(dp(22), dp(14), dp(22), dp(14))
      background = GradientDrawable().apply {
        setColor(Color.rgb(83, 109, 254))
        cornerRadius = dp(14).toFloat()
      }
      setOnClickListener { performGlobalAction(GLOBAL_ACTION_HOME) }
    })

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
    overlay = content
    (getSystemService(WINDOW_SERVICE) as WindowManager).addView(content, parameters)
  }

  private fun hideOverlay() {
    val currentOverlay = overlay ?: return
    (getSystemService(WINDOW_SERVICE) as WindowManager).removeView(currentOverlay)
    overlay = null
  }

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()
}
