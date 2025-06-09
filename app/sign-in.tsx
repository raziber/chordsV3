import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { GoogleSigninButton } from "@react-native-google-signin/google-signin";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";

const { width } = Dimensions.get("window");

export default function SignInScreen() {
  const { signIn, isLoading } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const colorScheme = useColorScheme();

  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      await signIn();
    } catch (error: any) {
      Alert.alert(
        "Sign In Failed",
        "Unable to sign in with Google. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const isDark = colorScheme === "dark";

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        {/* App Logo/Icon */}
        <View style={styles.logoContainer}>
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Welcome Text */}
        <View style={styles.welcomeContainer}>
          <ThemedText type="title" style={styles.title}>
            Welcome to Chords
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Your ultimate guitar companion for chord progressions and tabs
          </ThemedText>
        </View>

        {/* Sign In Options */}
        <View style={styles.signInContainer}>
          <ThemedText type="subtitle" style={styles.signInTitle}>
            Sign in to get started
          </ThemedText>

          <ThemedText style={styles.signInDescription}>
            Sign in to access your chord library, save your favorite songs, and
            sync across devices.
          </ThemedText>

          {/* Google Sign In Button */}
          <View style={styles.buttonContainer}>
            {isSigningIn || isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={isDark ? "#ffffff" : "#007AFF"}
                />
                <ThemedText style={styles.loadingText}>
                  Signing in...
                </ThemedText>
              </View>
            ) : (
              <GoogleSigninButton
                size={GoogleSigninButton.Size.Wide}
                color={GoogleSigninButton.Color.Dark}
                onPress={handleGoogleSignIn}
                disabled={isSigningIn || isLoading}
                style={styles.googleButton}
              />
            )}
          </View>

          {/* Future sign-in options placeholder */}
          <View style={styles.futureOptions}>
            <ThemedText style={styles.futureOptionsText}>
              More sign-in options coming soon
            </ThemedText>
          </View>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  logoContainer: {
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
  },
  welcomeContainer: {
    alignItems: "center",
    marginBottom: 60,
  },
  title: {
    textAlign: "center",
    marginBottom: 16,
    fontSize: 32,
    fontWeight: "bold",
  },
  subtitle: {
    textAlign: "center",
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.7,
    maxWidth: width - 80,
  },
  signInContainer: {
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
  },
  signInTitle: {
    marginBottom: 12,
    fontSize: 20,
    fontWeight: "600",
  },
  signInDescription: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 32,
    opacity: 0.7,
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    marginBottom: 24,
  },
  googleButton: {
    width: 240,
    height: 48,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    width: 240,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    opacity: 0.7,
  },
  futureOptions: {
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(128, 128, 128, 0.2)",
    width: "100%",
  },
  futureOptionsText: {
    fontSize: 12,
    opacity: 0.5,
    textAlign: "center",
  },
});
