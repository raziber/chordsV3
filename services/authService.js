// c:\Dev\Apps\Chords\V3\chordsV3\services\authService.js
import React, { useEffect, useState } from "react";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import {
  GoogleAuthProvider,
  signInWithCredential,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "../config/firebaseConfig"; // Assumes firebaseConfig.js is in ../config/

// IMPORTANT: Call WebBrowser.maybeCompleteAuthSession(); at the root of your app.
// For example, in your main App.js or _layout.tsx file.
// Example for _layout.tsx:
// import * as WebBrowser from 'expo-web-browser';
// WebBrowser.maybeCompleteAuthSession();
//
// export default function RootLayout() { ... }

// --- Placeholder Client IDs ---
// IMPORTANT: You MUST replace these with your actual client IDs from Google Cloud Console.
// For Expo Go, `expoClientId` is typically your Web client ID.
// For standalone builds, you need to configure specific iOS and Android client IDs.
// Refer to Expo and Google Sign-In documentation for details on obtaining these.
const EXPO_GO_CLIENT_ID =
  "138069181634-0fkb3pqem336q4rong67762b7a7dv188.apps.googleusercontent.com";
const IOS_CLIENT_ID = "YOUR_IOS_CLIENT_ID_HERE";
const ANDROID_CLIENT_ID = "YOUR_ANDROID_CLIENT_ID_HERE";
// const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID_FOR_STANDARD_WEB_BUILDS_HERE'; // If not using Expo Go for web

export const useGoogleAuthentication = () => {
  const [user, setUser] = useState(null); // Stores the Firebase user object
  const [error, setError] = useState(null); // Stores any error during authentication
  const [loading, setLoading] = useState(false); // True while auth process is ongoing

  // Configure the Google authentication request
  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: EXPO_GO_CLIENT_ID,
    iosClientId: IOS_CLIENT_ID,
    androidClientId: ANDROID_CLIENT_ID,
    // webClientId: WEB_CLIENT_ID, // Use if you have a separate web client ID for web builds
    // You can add scopes here if needed, e.g., ['profile', 'email', 'openid']
    // By default, 'openid' is usually included, which provides an ID token.
  });

  // Effect to listen for Firebase auth state changes
  useEffect(() => {
    setLoading(true); // Start loading while checking auth state
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false); // Stop loading once auth state is determined
    });
    return () => unsubscribe(); // Cleanup subscription on unmount
  }, []);

  // Effect to handle the response from Google Sign-In
  useEffect(() => {
    const processAuthResponse = async () => {
      if (response?.type === "success") {
        setLoading(true);
        setError(null);
        const { authentication } = response;

        if (authentication?.idToken) {
          try {
            const credential = GoogleAuthProvider.credential(
              authentication.idToken
            );
            // Sign in to Firebase with the Google credential
            const userCredential = await signInWithCredential(auth, credential);
            // onAuthStateChanged will set the user, so no explicit setUser(userCredential.user) here.
            console.log("Firebase: Successfully signed in with Google!");
          } catch (e) {
            console.error("Firebase sign-in error:", e);
            setError(e);
          } finally {
            setLoading(false);
          }
        } else {
          const msg =
            "Google Sign-In: No ID token received in authentication object.";
          console.error(msg);
          setError(new Error(msg));
          setLoading(false);
        }
      } else if (response?.type === "error") {
        const msg =
          response.error?.message ||
          "Google Sign-In: An unknown error occurred.";
        console.error("Google Sign-In error:", response.error);
        setError(new Error(msg));
        setLoading(false);
      } else if (response?.type === "cancel" || response?.type === "dismiss") {
        console.log(
          "Google Sign-In: User cancelled or dismissed the login flow."
        );
        // Optionally set an error or state to indicate cancellation
        // setError(new Error("Sign-in cancelled by user."));
        setLoading(false); // Ensure loading is stopped
      }
    };

    if (response) {
      // Only process if there is a response
      processAuthResponse();
    }
  }, [response]);

  // Function to initiate the Google Sign-In flow
  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      // `promptAsync` will open the Google Sign-In prompt
      // The `useEffect` observing `response` will handle the outcome.
      await promptAsync();
      // If promptAsync itself errors or is cancelled immediately,
      // the response useEffect might not fire or might set loading to false.
      // We ensure loading is managed if promptAsync completes without 'success' response.
      if (
        !response ||
        (response.type !== "success" &&
          response.type !== "cancel" &&
          response.type !== "dismiss" &&
          response.type !== "error")
      ) {
        // This case might occur if promptAsync finishes but no clear response type is set yet,
        // or if it's an unexpected state. The useEffect for response should ideally handle all.
        // For safety, if not already handled by response effect:
        // setLoading(false);
      }
    } catch (e) {
      console.error("Error during Google sign-in prompt:", e);
      setError(e);
      setLoading(false);
    }
  };

  // Function to sign out from Firebase
  const signOut = async () => {
    setLoading(true);
    setError(null);
    try {
      await auth.signOut();
      // onAuthStateChanged will set user to null.
      console.log("Firebase: Signed out successfully!");
    } catch (e) {
      console.error("Firebase sign-out error:", e);
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  return {
    user, // The current Firebase user (or null)
    signInWithGoogle, // Function to trigger Google Sign-In
    signOut, // Function to sign out
    loading, // Boolean indicating if an auth operation is in progress
    error, // Error object if an auth operation failed
    isReady: !!request, // Boolean indicating if the Google Auth request is ready (can be used to enable/disable UI button)
  };
};
