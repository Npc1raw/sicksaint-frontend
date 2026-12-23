import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCzcuJ-MmJFgmBPNKESB9fCV9zEDIbCCcA',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'sicksaint-35791.firebaseapp.com',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || 'https://sicksaint-35791-default-rtdb.firebaseio.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'sicksaint-35791',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'sicksaint-35791.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '793392405502',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:793392405502:web:b0a6865dc066e024fcbeaf',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-LNJ1DSSPQK',
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firebaseDb = getDatabase(firebaseApp);

let analyticsPromise = null;

export function initFirebaseAnalytics() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((supported) => (supported ? getAnalytics(firebaseApp) : null))
      .catch(() => null);
  }
  return analyticsPromise;
}
