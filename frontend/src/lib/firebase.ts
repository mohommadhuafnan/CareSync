import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getAnalytics, isSupported, Analytics } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyApxAtznfkWZHabO9pUidk1JQ3Je-6sIEk",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "zeno-fb90a.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "zeno-fb90a",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "zeno-fb90a.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "782229853254",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:782229853254:web:1b161b571082e591a5e647",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-PDLCXP136H",
};

// Initialize Firebase safely
export const firebaseApp: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth: Auth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Initialize Analytics safely (supported only in client/browser contexts)
export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(firebaseApp);
    }
  }).catch(() => {
    // Analytics unavailable (e.g. cookie blockers, test environment)
  });
}
