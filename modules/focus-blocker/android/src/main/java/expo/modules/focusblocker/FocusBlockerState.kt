package expo.modules.focusblocker

import android.content.ComponentName
import android.content.Context
import android.provider.Settings
import org.json.JSONArray
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

internal data class FocusBlockerSession(
  val active: Boolean,
  val mode: String,
  val packages: List<String>,
  val expiresAt: Long,
  val reason: String,
  val titles: List<String>
) {
  fun asMap(): Map<String, Any> = mapOf(
    "active" to active,
    "mode" to mode,
    "packages" to packages,
    "expiresAt" to expiresAt.toDouble(),
    "reason" to reason,
    "titles" to titles
  )
}

private data class WatchedTask(
  val title: String,
  val deadline: String,
  val status: String
)

/**
 * Menyimpan dua lapis pemblokiran yang independen:
 *
 * 1. Lapis timer — sesi Fokus Mode manual (MOD-09). Berakhir sendiri saat
 *    `expires_at` terlewati.
 * 2. Lapis kunci paksa — diaktifkan ketika anggota kelompok melewati deadline
 *    (MOD-10). Tidak memiliki waktu kedaluwarsa; hanya lepas ketika daftar
 *    pantau tidak lagi memuat tugas terlambat.
 *
 * Kedua lapis sengaja dipisah agar menghentikan salah satunya tidak menghapus
 * yang lain.
 */
internal object FocusBlockerState {
  private const val PREFERENCES = "tugasin_focus_blocker"

  private const val KEY_ACTIVE = "active"
  private const val KEY_PACKAGES = "packages"
  private const val KEY_EXPIRES_AT = "expires_at"

  private const val KEY_LOCKED_ACTIVE = "locked_active"
  private const val KEY_LOCKED_PACKAGES = "locked_packages"
  private const val KEY_LOCKED_TITLES = "locked_titles"
  private const val KEY_LOCKED_REASON = "locked_reason"

  private const val KEY_WATCH_TASKS = "watch_tasks"
  private const val KEY_WATCH_PACKAGES = "watch_packages"

  internal const val MODE_NONE = "none"
  internal const val MODE_TIMER = "timer"
  internal const val MODE_LOCKED = "locked"

  private const val STATUS_COMPLETED = "Completed"

  fun preferences(context: Context) =
    context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)

  private fun todayKey(): String =
    SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

  fun hasAccessibilityPermission(context: Context): Boolean {
    val componentName = ComponentName(context, FocusBlockerAccessibilityService::class.java)
      .flattenToString()
    val enabledServices = Settings.Secure.getString(
      context.contentResolver,
      Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
    ) ?: return false

    return enabledServices.split(':').any { it.equals(componentName, ignoreCase = true) }
  }

  fun getSession(context: Context): Map<String, Any> {
    val preferences = preferences(context)
    val now = System.currentTimeMillis()

    val timerExpiresAt = preferences.getLong(KEY_EXPIRES_AT, 0L)
    val timerActive = preferences.getBoolean(KEY_ACTIVE, false) && timerExpiresAt > now
    val timerPackages = if (timerActive) {
      preferences.getStringSet(KEY_PACKAGES, emptySet()).orEmpty().toList()
    } else {
      emptyList()
    }

    val lockedActive = preferences.getBoolean(KEY_LOCKED_ACTIVE, false)
    val lockedPackages = if (lockedActive) {
      preferences.getStringSet(KEY_LOCKED_PACKAGES, emptySet()).orEmpty().toList()
    } else {
      emptyList()
    }
    val lockedTitles = if (lockedActive) {
      preferences.getStringSet(KEY_LOCKED_TITLES, emptySet()).orEmpty().toList().sorted()
    } else {
      emptyList()
    }

    val mode = when {
      lockedActive -> MODE_LOCKED
      timerActive -> MODE_TIMER
      else -> MODE_NONE
    }

    return FocusBlockerSession(
      active = lockedActive || timerActive,
      mode = mode,
      packages = (lockedPackages + timerPackages).distinct(),
      expiresAt = if (timerActive) timerExpiresAt else 0L,
      reason = if (lockedActive) preferences.getString(KEY_LOCKED_REASON, "").orEmpty() else "",
      titles = lockedTitles
    ).asMap()
  }

  // --- Lapis timer manual -------------------------------------------------

  fun start(context: Context, packageNames: List<String>, expiresAt: Long) {
    preferences(context).edit()
      .putBoolean(KEY_ACTIVE, true)
      .putStringSet(KEY_PACKAGES, packageNames.toSet())
      .putLong(KEY_EXPIRES_AT, expiresAt)
      .apply()
  }

  /**
   * Hanya membersihkan lapis timer. Lapis kunci paksa tetap dipertahankan agar
   * mengakhiri sesi manual tidak membuka blokir akibat deadline terlewat.
   */
  fun stopTimer(context: Context) {
    preferences(context).edit()
      .remove(KEY_ACTIVE)
      .remove(KEY_PACKAGES)
      .remove(KEY_EXPIRES_AT)
      .apply()
  }

  fun isTimerExpired(context: Context): Boolean {
    val preferences = preferences(context)
    return preferences.getBoolean(KEY_ACTIVE, false)
      && preferences.getLong(KEY_EXPIRES_AT, 0L) <= System.currentTimeMillis()
  }

  // --- Lapis kunci paksa --------------------------------------------------

  /**
   * Menyimpan daftar tugas kelompok yang sedang dipantau beserta daftar paket
   * yang diblokir ketika kunci aktif. Data disimpan mentah sebagai JSON agar
   * layanan aksesibilitas dapat mengevaluasi deadline sendiri tanpa bantuan
   * JavaScript.
   */
  fun setWatchList(context: Context, tasksJson: String, packageNames: List<String>) {
    val sanitized = try {
      JSONArray(tasksJson).toString()
    } catch (error: Exception) {
      "[]"
    }

    preferences(context).edit()
      .putString(KEY_WATCH_TASKS, sanitized)
      .putStringSet(KEY_WATCH_PACKAGES, packageNames.map(String::trim).filter(String::isNotEmpty).toSet())
      .apply()
  }

  fun clearWatchList(context: Context) {
    preferences(context).edit()
      .remove(KEY_WATCH_TASKS)
      .remove(KEY_WATCH_PACKAGES)
      .apply()
    stopLocked(context)
  }

  private fun readWatchedTasks(context: Context): List<WatchedTask> {
    val raw = preferences(context).getString(KEY_WATCH_TASKS, null) ?: return emptyList()

    return try {
      val array = JSONArray(raw)
      (0 until array.length()).mapNotNull { index ->
        val item = array.optJSONObject(index) ?: return@mapNotNull null
        val deadline = item.optString("deadline")
        if (deadline.isBlank()) return@mapNotNull null
        WatchedTask(
          title = item.optString("title"),
          deadline = deadline,
          status = item.optString("status")
        )
      }
    } catch (error: Exception) {
      // Daftar pantau rusak tidak boleh membuat layanan berhenti bekerja.
      emptyList()
    }
  }

  /**
   * Menghitung ulang lapis kunci paksa dari daftar pantau.
   *
   * Dipanggil setiap data tugas berubah dari JavaScript, setiap perpindahan
   * jendela, dan setiap tick layanan. Inilah yang membuat kunci tetap berlaku
   * ketika aplikasi TugasIn tidak sedang dibuka, termasuk saat deadline baru
   * terlewati tengah malam.
   */
  fun reconcile(context: Context): Map<String, Any> {
    val preferences = preferences(context)
    val today = todayKey()

    val overdueTitles = readWatchedTasks(context)
      .filter { task -> task.status != STATUS_COMPLETED && task.deadline < today }
      .map { task -> task.title.ifBlank { "Tugas tanpa judul" } }
      .distinct()
      .sorted()

    if (overdueTitles.isEmpty()) {
      // Hanya tulis bila lapis kunci memang sedang aktif. Menulis tanpa
      // perubahan akan memicu listener preferensi dan berujung rekursi.
      if (preferences.getBoolean(KEY_LOCKED_ACTIVE, false)) stopLocked(context)
      return getSession(context)
    }

    val blockedPackages = preferences
      .getStringSet(KEY_WATCH_PACKAGES, emptySet())
      .orEmpty()

    val reason = if (overdueTitles.size == 1) {
      "\"${overdueTitles.first()}\" sudah melewati deadline dan belum disetujui pembuat proyek."
    } else {
      "${overdueTitles.size} tugas kelompok sudah melewati deadline dan belum disetujui pembuat proyek."
    }

    val alreadyApplied = preferences.getBoolean(KEY_LOCKED_ACTIVE, false)
      && preferences.getStringSet(KEY_LOCKED_PACKAGES, emptySet()).orEmpty() == blockedPackages
      && preferences.getStringSet(KEY_LOCKED_TITLES, emptySet()).orEmpty() == overdueTitles.toSet()
      && preferences.getString(KEY_LOCKED_REASON, "") == reason

    if (!alreadyApplied) {
      preferences.edit()
        .putBoolean(KEY_LOCKED_ACTIVE, true)
        .putStringSet(KEY_LOCKED_PACKAGES, blockedPackages.toSet())
        .putStringSet(KEY_LOCKED_TITLES, overdueTitles.toSet())
        .putString(KEY_LOCKED_REASON, reason)
        .apply()
    }

    return getSession(context)
  }

  fun stopLocked(context: Context) {
    preferences(context).edit()
      .remove(KEY_LOCKED_ACTIVE)
      .remove(KEY_LOCKED_PACKAGES)
      .remove(KEY_LOCKED_TITLES)
      .remove(KEY_LOCKED_REASON)
      .apply()
  }
}
