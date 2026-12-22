import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Object.values(firebaseConfig)
  .every((value) => typeof value === 'string' && value.trim().length > 0);

const firebaseApp = isFirebaseConfigured
  ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
  : null;

function initializeFirebaseAuth(app) {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    if (
      error
      && typeof error === 'object'
      && 'code' in error
      && error.code === 'auth/already-initialized'
    ) {
      return getAuth(app);
    }

    throw error;
  }
}

export const auth = firebaseApp ? initializeFirebaseAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;

export function getFirebaseAuth() {
  if (!auth) {
    throw new Error(
      'Firebase belum dikonfigurasi. Isi nilai EXPO_PUBLIC_FIREBASE_* di file .env.local.'
    );
  }

  return auth;
}

export function getFirebaseFirestore() {
  if (!db) {
    throw new Error(
      'Firebase belum dikonfigurasi. Isi nilai EXPO_PUBLIC_FIREBASE_* di file .env.local.'
    );
  }

  return db;
}
