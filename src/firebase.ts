import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, EmailAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Config from firebase-applet-config.json
const firebaseConfig = {
  projectId: "gen-lang-client-0475783731",
  appId: "1:264882872231:web:ce620f07d099b6da49e082",
  apiKey: "AIzaSyDrTeL_eXChYnJd1Sn1z3pp09DNhyZbVU4",
  authDomain: "gen-lang-client-0475783731.firebaseapp.com",
  storageBucket: "gen-lang-client-0475783731.firebasestorage.app",
  messagingSenderId: "264882872231",
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

// Authentication Providers
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { GoogleAuthProvider, EmailAuthProvider };
