// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase config from your Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyBBxeJ8FPQr8XCGfrS-wx8eaRgIGmg5p2c",
  authDomain: "chords-app-razi.firebaseapp.com",
  projectId: "chords-app-razi",
  storageBucket: "chords-app-razi.appspot.com",
  messagingSenderId: "138069181634",
  appId: "1:138069181634:web:af964ef694b76e20b3e75b",
  measurementId: "G-G9PVCHXNHD",
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Export Firebase Auth and Firestore instances
export const auth = getAuth(app);
export const db = getFirestore(app);
