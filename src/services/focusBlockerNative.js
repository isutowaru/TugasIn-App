import { requireOptionalNativeModule } from 'expo-modules-core';
import { FOCUS_MODES } from '../constants/focusApps';

const nativeModule = requireOptionalNativeModule('TugasInFocusBlocker');

export function isFocusBlockerAvailable() {
  return Boolean(nativeModule);
}

function requireModule() {
  if (!nativeModule) {
    throw new Error(
      'Fokus Mode memerlukan development build Android. Fitur pemblokiran tidak tersedia di Expo Go.'
    );
  }
  return nativeModule;
}

export function getInstalledApps() {
  return requireModule().getInstalledApps();
}

export function hasAccessibilityPermission() {
  return requireModule().hasAccessibilityPermission();
}

export function openAccessibilitySettings() {
  return requireModule().openAccessibilitySettings();
}

/**
 * Menormalkan respons native agar pemanggil tidak perlu menangani bentuk data
 * mentah. Native mengembalikan dua lapis pemblokiran yang sudah digabung.
 */
export async function getNativeFocusSession() {
  const session = await requireModule().getSession();
  const mode = session?.mode === FOCUS_MODES.locked
    ? FOCUS_MODES.locked
    : session?.mode === FOCUS_MODES.timer
      ? FOCUS_MODES.timer
      : FOCUS_MODES.none;

  return {
    active: Boolean(session?.active),
    mode,
    packages: Array.isArray(session?.packages) ? session.packages : [],
    expiresAt: typeof session?.expiresAt === 'number' ? session.expiresAt : 0,
    reason: typeof session?.reason === 'string' ? session.reason : '',
    titles: Array.isArray(session?.titles) ? session.titles : [],
    locked: mode === FOCUS_MODES.locked,
    timerActive: mode === FOCUS_MODES.timer,
  };
}

export function startBlocking(packageNames, expiresAt) {
  return requireModule().startBlocking(packageNames, expiresAt);
}

export async function stopBlockingIfAvailable() {
  if (!nativeModule) return false;
  await nativeModule.stopBlocking();
  return true;
}

/**
 * Menghentikan sesi manual saja. Kunci paksa akibat deadline tidak tersentuh,
 * sehingga mengakhiri sesi manual tidak membuka blokir.
 */
export function stopBlocking() {
  return requireModule().stopBlocking();
}

/**
 * Mengirim daftar tugas kelompok yang dipantau ke penyimpanan native.
 *
 * Daftar ini sengaja memuat seluruh tugas yang masih relevan, bukan hanya yang
 * sudah terlambat, agar layanan aksesibilitas dapat mengaktifkan kunci sendiri
 * ketika deadline baru terlewati sementara aplikasi TugasIn tidak dibuka.
 */
export function setOverdueWatchList(tasks, packageNames) {
  return requireModule().setOverdueWatchList(JSON.stringify(tasks), packageNames);
}

export function clearOverdueWatchList() {
  return requireModule().clearOverdueWatchList();
}

export function reconcileLock() {
  return requireModule().reconcileLock();
}

export function stopLockedBlocking() {
  return requireModule().stopLockedBlocking();
}
