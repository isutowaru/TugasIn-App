import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, getFirebaseAuth } from './firebase';

export function subscribeToAuth(onUserChanged, onError) {
  if (!auth) {
    onUserChanged(null);
    return () => {};
  }

  return onAuthStateChanged(auth, onUserChanged, onError);
}

export async function signInWithEmail(email, password) {
  return signInWithEmailAndPassword(
    getFirebaseAuth(),
    email.trim(),
    password
  );
}

export async function registerWithEmail(name, email, password) {
  const credential = await createUserWithEmailAndPassword(
    getFirebaseAuth(),
    email.trim(),
    password
  );

  await updateProfile(credential.user, { displayName: name.trim() });
  return credential;
}

export async function updateUserDisplayName(value) {
  const displayName = typeof value === 'string' ? value.trim() : '';
  if (!displayName || displayName.length > 60) {
    throw new Error('Nama profil harus diisi dan maksimal 60 karakter.');
  }

  const currentUser = getFirebaseAuth().currentUser;
  if (!currentUser) {
    throw new Error('Sesi login berakhir. Silakan masuk kembali.');
  }

  await updateProfile(currentUser, { displayName });
  return { uid: currentUser.uid, displayName };
}

export async function sendPasswordReset(email) {
  const firebaseAuth = getFirebaseAuth();
  firebaseAuth.languageCode = 'id';
  return sendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function signOutCurrentUser() {
  return signOut(getFirebaseAuth());
}

export function getAuthErrorMessage(error) {
  const code = error
    && typeof error === 'object'
    && 'code' in error
    ? error.code
    : null;

  switch (code) {
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email atau password tidak cocok.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk.';
    case 'auth/weak-password':
      return 'Password terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Coba lagi beberapa saat.';
    case 'auth/requires-recent-login':
      return 'Silakan masuk kembali sebelum memperbarui data profil.';
    case 'auth/network-request-failed':
      return 'Tidak dapat terhubung. Periksa koneksi internetmu.';
    case 'auth/operation-not-allowed':
      return 'Metode Email/Password belum diaktifkan di Firebase Console.';
    case 'auth/invalid-api-key':
      return 'Konfigurasi Firebase tidak valid. Periksa nilai di .env.local.';
    default:
      if (error instanceof Error && error.message) return error.message;
      return 'Terjadi kesalahan saat menghubungi Firebase. Coba lagi.';
  }
}
