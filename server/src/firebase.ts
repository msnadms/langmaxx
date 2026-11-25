import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// Credentials come from the service account JSON pointed to by
// GOOGLE_APPLICATION_CREDENTIALS. The Admin SDK bypasses security rules.
const app = initializeApp({
  credential: applicationDefault(),
  projectId: process.env.FIREBASE_PROJECT_ID,
});

export const adminAuth = getAuth(app);
export const db = getFirestore(app);
