# 🔐 React Native + Firebase Auth Setup (with Google Sign-In)

This step-by-step guide sets up user authentication using **Firebase**, with **Google Sign-In** in a **React Native + Expo Go** app. Each step is isolated and should be followed one at a time. GitHub Copilot will be told to wait for your "OK" before proceeding to the next step.

---

## 📄 Documentation Links (Copilot Reference)

Paste any documentation here for Copilot to use as reference during coding.

```

[https://docs.expo.dev/guides/authentication/#google](https://docs.expo.dev/guides/authentication/#google)
[https://firebase.google.com/docs/auth](https://firebase.google.com/docs/auth)
[https://firebase.google.com/docs/firestore](https://firebase.google.com/docs/firestore)
[https://firebase.google.com/docs/auth/android/email-link-migration](https://firebase.google.com/docs/auth/android/email-link-migration)
[https://firebase.google.com/support/dynamic-links-faq](https://firebase.google.com/support/dynamic-links-faq)

```

---

## ✅ STEP 1: Set Up Firebase Project and Install Packages

**Tasks:**

- Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
- Register your app as a **Web App**
- Enable **Authentication** (Email/Password + Google Sign-In)
- Enable **Firestore Database**
- Install required packages:

```bash
npx expo install firebase
npx expo install expo-auth-session expo-application
```

**Commit message:**

```
chore: Set up Firebase project and install dependencies
```

---

## ✅ STEP 2: Create Firebase Initialization File

**Tasks:**

- Create a file called `firebaseConfig.js`
- Initialize Firebase using web config
- Export `auth` and `db` objects for use in the app

**File: `firebaseConfig.js`**

```js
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
```

**Commit message:**

```
feat: Add firebaseConfig.js to initialize Firebase, auth, and Firestore
```

---

## ✅ STEP 3: Implement Google Sign-In Logic

**Tasks:**

- Use `expo-auth-session` to authenticate with Google
- Get ID token and access token
- Use `signInWithCredential()` with Firebase

**Commit message:**

```
feat: Add Google sign-in logic using expo-auth-session and Firebase
```

---

## ✅ STEP 4: Create a Sign-In Button in the UI

**Tasks:**

- Add a button in your app
- Trigger the login logic when pressed
- Show logged-in user's name/email

**Commit message:**

```
feat: Add Sign-In button and display user info
```

---

## ✅ STEP 5: Store User Data in Firestore

**Tasks:**

- After login, save user info in Firestore under `users/{uid}`
- Use `setDoc(..., { merge: true })` to avoid overwrites

**Commit message:**

```
feat: Save authenticated user data to Firestore
```

---

## ✅ STEP 6: Add Sign-Out Logic

**Tasks:**

- Implement sign-out button and logic
- Update UI accordingly

**Commit message:**

```
feat: Add sign-out button and logic
```

---

## ✅ STEP 7: Implement Auto-Login on App Start

**Tasks:**

- Use `onAuthStateChanged()` to check if user is already logged in
- Update app state accordingly

**Commit message:**

```
feat: Implement auto-login via Firebase onAuthStateChanged
```

---

## ✅ STEP 8: Error Handling and Edge Cases

**Tasks:**

- Add try/catch blocks around login logic
- Show user-friendly error messages
- Handle cancellations, expired tokens, etc.

**Commit message:**

```
fix: Improve auth flow robustness with error handling
```

---

## ✅ STEP 9: Refactor and Organize Code

**Tasks:**

- Move auth logic to `authService.js`
- Move UI components into separate folders
- Comment and clean up files

**Commit message:**

```
refactor: Clean up and modularize Firebase auth logic
```
