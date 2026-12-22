/**
 * Konstanta bersama untuk Fokus Mode manual (MOD-09) dan kunci paksa akibat
 * deadline kelompok yang terlewat (MOD-10).
 *
 * Nilai di sini dipakai oleh layer JavaScript dan harus tetap sinkron dengan
 * kunci SharedPreferences pada `FocusBlockerState.kt`.
 */

export const PRESET_APPS = [
  { label: 'Instagram', packageName: 'com.instagram.android' },
  { label: 'Facebook', packageName: 'com.facebook.katana' },
  { label: 'TikTok', packageName: 'com.zhiliaoapp.musically' },
];

export const PRESET_PACKAGES = PRESET_APPS.map((app) => app.packageName);

/**
 * Aplikasi yang diblokir saat kunci paksa aktif ketika pengguna belum pernah
 * menyesuaikan pilihan. Hanya paket yang terpasang yang benar-benar diblokir.
 */
export const DEFAULT_LOCK_PACKAGES = PRESET_PACKAGES;

export const LOCK_STATE_STORAGE_PREFIX = 'focus-lock:';
export const LOCK_PACKAGE_PREFERENCE_PREFIX = 'focus-lock-packages:';

export const FOCUS_MODES = {
  none: 'none',
  timer: 'timer',
  locked: 'locked',
};

export const OVERDUE_STATUS_LABEL = 'Terlambat';

export function getPresetLabel(packageName) {
  const preset = PRESET_APPS.find((app) => app.packageName === packageName);
  if (preset) return preset.label;
  return packageName;
}