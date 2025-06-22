/**
 * Spotify OAuth Callback Handler
 * Author: Razi Berg
 *
 * Handles the redirect from Spotify OAuth and closes the auth session.
 * This route is triggered when user returns from Spotify authentication.
 */

import { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";

export default function CallbackScreen() {
  const router = useRouter();

  useEffect(() => {
    // Complete the auth session and redirect back to home
    const handleCallback = async () => {
      try {
        // This completes the OAuth flow
        WebBrowser.maybeCompleteAuthSession();
        // Small delay to ensure the auth session completes
        setTimeout(() => {
          // Navigate back to home screen
          router.replace("/");
        }, 1000);
      } catch (error) {
        console.error("Callback handling error:", error);
        // Still navigate back on error
        router.replace("/");
      }
    };

    handleCallback();
  }, [router]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Completing Spotify authentication...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1DB954",
  },
  text: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
});
