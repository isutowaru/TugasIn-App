package expo.modules.focusblocker

import android.content.ComponentName
import android.content.Context
import android.provider.Settings

internal data class FocusBlockerSession(
  val active: Boolean,
  val packages: List<String>,
  val expiresAt: Long
) {
  fun asMap(): Map<String, Any> = mapOf(
    "active" to active,
    "packages" to packages,
    "expiresAt" to expiresAt.toDouble()
  )
}

internal object FocusBlockerState {
  private const val PREFERENCES = "tugasin_focus_blocker"
  private const val KEY_ACTIVE = "active"
  private const val KEY_PACKAGES = "packages"
  private const val KEY_EXPIRES_AT = "expires_at"

  fun preferences(context: Context) =
    context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)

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
    val expiresAt = preferences.getLong(KEY_EXPIRES_AT, 0L)
    val active = preferences.getBoolean(KEY_ACTIVE, false)
      && expiresAt > System.currentTimeMillis()
    val packages = if (active) {
      preferences.getStringSet(KEY_PACKAGES, emptySet()).orEmpty().toList()
    } else {
      emptyList()
    }

    return FocusBlockerSession(active, packages, if (active) expiresAt else 0L).asMap()
  }

  fun start(context: Context, packageNames: List<String>, expiresAt: Long) {
    preferences(context).edit()
      .putBoolean(KEY_ACTIVE, true)
      .putStringSet(KEY_PACKAGES, packageNames.toSet())
      .putLong(KEY_EXPIRES_AT, expiresAt)
      .apply()
  }

  fun stop(context: Context) {
    preferences(context).edit().clear().apply()
  }

  fun isExpired(context: Context): Boolean {
    val preferences = preferences(context)
    return preferences.getBoolean(KEY_ACTIVE, false)
      && preferences.getLong(KEY_EXPIRES_AT, 0L) <= System.currentTimeMillis()
  }
}
