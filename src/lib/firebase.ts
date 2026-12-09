import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const env = import.meta.env;

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
};

/** True when the .env values (or Vercel environment variables) are present. */
export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId);

// When not configured we still initialise with placeholders so the UI renders
// (and shows a setup banner) instead of crashing on startup.
const app = initializeApp(
  isFirebaseConfigured
    ? config
    : {
        apiKey: 'not-configured',
        authDomain: 'localhost',
        projectId: 'not-configured',
        appId: 'not-configured',
      },
);

export const auth = getAuth(app);
export const db = getFirestore(app);
