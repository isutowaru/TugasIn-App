import { requireOptionalNativeModule } from 'expo-modules-core';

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

export function getNativeFocusSession() {
  return requireModule().getSession();
}

export function startBlocking(packageNames, expiresAt) {
  return requireModule().startBlocking(packageNames, expiresAt);
}

export async function stopBlockingIfAvailable() {
  if (!nativeModule) return false;
  await nativeModule.stopBlocking();
  return true;
}

export function stopBlocking() {
  return requireModule().stopBlocking();
}
