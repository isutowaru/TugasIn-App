import AsyncStorage from '@react-native-async-storage/async-storage';

function getStorageKey(uid) {
  if (typeof uid !== 'string' || !uid.trim()) {
    throw new Error('Akun diperlukan untuk menyimpan sesi Fokus Mode.');
  }
  return `focus-session:${uid}`;
}

export async function getFocusSession(uid) {
  const serialized = await AsyncStorage.getItem(getStorageKey(uid));
  if (serialized === null) return null;

  const session = JSON.parse(serialized);
  if (
    !session
    || typeof session.expiresAt !== 'number'
    || !Array.isArray(session.packageNames)
  ) {
    throw new Error('Data sesi Fokus Mode tidak valid. Hentikan sesi lalu coba lagi.');
  }
  return session;
}

export async function saveFocusSession(uid, session) {
  await AsyncStorage.setItem(getStorageKey(uid), JSON.stringify(session));
}

export async function clearFocusSession(uid) {
  await AsyncStorage.removeItem(getStorageKey(uid));
}
