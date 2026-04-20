// firebase.js
// REPLACE the values below with your actual Firebase project credentials
// Go to: Firebase Console → Project Settings → Your Apps → Firebase SDK snippet → Config

import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCWwDzb23EwYXccwWLquS2eNejwYGoR14U",
  authDomain: "akemo-s-e-office.firebaseapp.com",
  projectId: "akemo-s-e-office",
  storageBucket: "akemo-s-e-office.firebasestorage.app",
  messagingSenderId: "867606930596",
  appId: "1:867606930596:web:f286d99f930533455b3231",
};

// Initialize Firebase (avoid duplicate initialization)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
