package expo.modules.focusblocker

import android.content.Intent
import android.provider.Settings
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FocusBlockerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TugasInFocusBlocker")

    AsyncFunction("getInstalledApps") {
      val context = appContext.applicationContext
      val packageManager = context.packageManager
      val launcherIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
      val activities = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        packageManager.queryIntentActivities(
          launcherIntent,
          PackageManager.ResolveInfoFlags.of(0L)
        )
      } else {
        @Suppress("DEPRECATION")
        packageManager.queryIntentActivities(launcherIntent, 0)
      }

      activities
        .asSequence()
        .map { it.activityInfo.applicationInfo }
        .filter { it.packageName != context.packageName }
        .filter { it.flags and ApplicationInfo.FLAG_SYSTEM == 0 }
        .distinctBy { it.packageName }
        .map {
          mapOf(
            "packageName" to it.packageName,
            "label" to it.loadLabel(packageManager).toString()
          )
        }
        .sortedBy { it["label"]?.lowercase() }
        .toList()
    }

    AsyncFunction("hasAccessibilityPermission") {
      FocusBlockerState.hasAccessibilityPermission(appContext.applicationContext)
    }

    AsyncFunction("openAccessibilitySettings") {
      appContext.applicationContext.startActivity(
        Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      )
    }

    AsyncFunction("getSession") {
      FocusBlockerState.getSession(appContext.applicationContext)
    }

    AsyncFunction("startBlocking") { packageNames: List<String>, expiresAt: Double ->
      val context = appContext.applicationContext
      val selectedPackages = packageNames.map(String::trim).filter(String::isNotEmpty).distinct()
      require(selectedPackages.isNotEmpty()) { "Pilih setidaknya satu aplikasi untuk diblokir." }
      require(expiresAt > System.currentTimeMillis()) { "Waktu sesi fokus sudah berakhir." }
      check(FocusBlockerState.hasAccessibilityPermission(context)) {
        "Aktifkan izin Aksesibilitas TugasIn sebelum memulai Fokus Mode."
      }
      FocusBlockerState.start(context, selectedPackages, expiresAt.toLong())
    }

    AsyncFunction("stopBlocking") {
      FocusBlockerState.stop(appContext.applicationContext)
    }
  }
}
