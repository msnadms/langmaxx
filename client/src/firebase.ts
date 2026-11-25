import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Web config from Firebase console → Project settings → Your apps.
// These values are not secrets; access is controlled by Auth + security rules.
const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
