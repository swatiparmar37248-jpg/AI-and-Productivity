import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, EmailAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfigJson from "../firebase-applet-config.json";

// Detect if custom environmental configuration is passed in (e.g., on Vercel deployment)
const hasEnvConfig = !!import.meta.env.VITE_FIREBASE_API_KEY;

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || firebaseConfigJson.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigJson.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || firebaseConfigJson.projectId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseConfigJson.appId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigJson.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigJson.messagingSenderId,
};

// Logging Diagnostic Info for easily identifying project mismatches and authorized domains in production
console.group("🚀 FlowMind AI - Firebase Diagnostic Audit");
console.log("Database Mode:", hasEnvConfig ? "Production (Custom Env)" : "Local AI Studio Sandbox");
console.log("Project ID:", firebaseConfig.projectId);
console.log("Auth Domain:", firebaseConfig.authDomain);
console.log("App ID:", firebaseConfig.appId);
if (typeof window !== "undefined") {
  console.log("Current Origin (window.location.origin):", window.location.origin);
  console.log("👉 Ensure '" + window.location.origin + "' is added to Authorized Domains in your Firebase Auth Console.");
}
console.groupEnd();

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Use custom db id if in local sandbox, otherwise default to user's standard or override db id
const databaseId = hasEnvConfig
  ? (import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || "(default)")
  : firebaseConfigJson.firestoreDatabaseId;

export const db = getFirestore(app, databaseId);

// Authentication Providers
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { GoogleAuthProvider, EmailAuthProvider };
