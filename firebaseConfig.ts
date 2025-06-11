import { initializeApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
  type Auth,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

console.log("🔥 Firebase config loading...");

const firebaseConfig = {
  apiKey: "AIzaSyBBxeJ8FPQr8XCGfrS-wx8eaRgIGmg5p2c",
  authDomain: "chords-app-razi.firebaseapp.com",
  projectId: "chords-app-razi",
  storageBucket: "chords-app-razi.appspot.com",
  messagingSenderId: "138069181634",
  appId: "1:138069181634:web:af964ef694b76e20b3e75b",
  measurementId: "G-G9PVCHXNHD",
};

const app = initializeApp(firebaseConfig);

let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
  console.log("🔥 Firebase auth initialized successfully");
} catch (error) {
  console.error("🔥 Error initializing Firebase auth:", error);
  console.log("🔥 Firebase auth already exists, getting instance");
  auth = getAuth(app);
}

export { auth };
