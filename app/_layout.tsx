// Root layout managing navigation and global providers
// Author: Razi Berg

// Import Firebase config first, before everything else
import "../config/firebaseConfig";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useColorScheme } from "@/hooks/useColorScheme";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { PlaylistProvider } from "@/contexts/PlaylistContext";
import { AccentColorProvider } from "@/contexts/AccentColorContext";
import SignInScreen from "./sign-in";
import { ActivityIndicator, View } from "react-native";
import SystemNavigationBar from "react-native-system-navigation-bar";

const TRANSPARENT_COLOR = "transparent";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Main app content that requires authentication
function MainApp() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

// App content with authentication logic
function AppContent() {
  const { user, isLoading } = useAuth();
  const colorScheme = useColorScheme();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colorScheme === "dark" ? "#000000" : "#ffffff",
        }}
      >
        <ActivityIndicator
          size="large"
          color={colorScheme === "dark" ? "#ffffff" : "#007AFF"}
        />
      </View>
    );
  }

  if (!user) {
    return (
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <SignInScreen />
        <StatusBar style="auto" />
      </ThemeProvider>
    );
  }

  return <MainApp />;
}

export default function RootLayout() {
  console.log("🚀 RootLayout rendering...");

  useEffect(() => {
    console.log("🚀 RootLayout useEffect - configuring Google Sign-In...");
    GoogleSignin.configure({
      webClientId:
        "138069181634-0fkb3pqem336q4rong67762b7a7dv188.apps.googleusercontent.com", // Web client ID from google-services.json
      scopes: ["profile", "email"],
      offlineAccess: true,
    });
    console.log("✅ Google Sign-In configured in RootLayout");
  }, []);
  // ================= System Navigation Bar =================
  useEffect(() => {
    SystemNavigationBar.setNavigationColor(TRANSPARENT_COLOR);
    SystemNavigationBar.setNavigationBarDividerColor(TRANSPARENT_COLOR);
    SystemNavigationBar.setNavigationBarContrastEnforced(false);
    SystemNavigationBar.setFitsSystemWindows(false);
  }, []);
  const [loaded] = useFonts({
    "Inter_18pt-Black": require("../assets/fonts/Inter/Inter_18pt-Black.ttf"),
    "Inter_18pt-BlackItalic": require("../assets/fonts/Inter/Inter_18pt-BlackItalic.ttf"),
    "Inter_18pt-Bold": require("../assets/fonts/Inter/Inter_18pt-Bold.ttf"),
    "Inter_18pt-BoldItalic": require("../assets/fonts/Inter/Inter_18pt-BoldItalic.ttf"),
    "Inter_18pt-ExtraBold": require("../assets/fonts/Inter/Inter_18pt-ExtraBold.ttf"),
    "Inter_18pt-ExtraBoldItalic": require("../assets/fonts/Inter/Inter_18pt-ExtraBoldItalic.ttf"),
    "Inter_18pt-ExtraLight": require("../assets/fonts/Inter/Inter_18pt-ExtraLight.ttf"),
    "Inter_18pt-ExtraLightItalic": require("../assets/fonts/Inter/Inter_18pt-ExtraLightItalic.ttf"),
    "Inter_18pt-Italic": require("../assets/fonts/Inter/Inter_18pt-Italic.ttf"),
    "Inter_18pt-Light": require("../assets/fonts/Inter/Inter_18pt-Light.ttf"),
    "Inter_18pt-LightItalic": require("../assets/fonts/Inter/Inter_18pt-LightItalic.ttf"),
    "Inter_18pt-Medium": require("../assets/fonts/Inter/Inter_18pt-Medium.ttf"),
    "Inter_18pt-MediumItalic": require("../assets/fonts/Inter/Inter_18pt-MediumItalic.ttf"),
    "Inter_18pt-Regular": require("../assets/fonts/Inter/Inter_18pt-Regular.ttf"),
    "Inter_18pt-SemiBold": require("../assets/fonts/Inter/Inter_18pt-SemiBold.ttf"),
    "Inter_18pt-SemiBoldItalic": require("../assets/fonts/Inter/Inter_18pt-SemiBoldItalic.ttf"),
    "Inter_18pt-Thin": require("../assets/fonts/Inter/Inter_18pt-Thin.ttf"),
    "Inter_18pt-ThinItalic": require("../assets/fonts/Inter/Inter_18pt-ThinItalic.ttf"),

    "Inter_24pt-Black": require("../assets/fonts/Inter/Inter_24pt-Black.ttf"),
    "Inter_24pt-BlackItalic": require("../assets/fonts/Inter/Inter_24pt-BlackItalic.ttf"),
    "Inter_24pt-Bold": require("../assets/fonts/Inter/Inter_24pt-Bold.ttf"),
    "Inter_24pt-BoldItalic": require("../assets/fonts/Inter/Inter_24pt-BoldItalic.ttf"),
    "Inter_24pt-ExtraBold": require("../assets/fonts/Inter/Inter_24pt-ExtraBold.ttf"),
    "Inter_24pt-ExtraBoldItalic": require("../assets/fonts/Inter/Inter_24pt-ExtraBoldItalic.ttf"),
    "Inter_24pt-ExtraLight": require("../assets/fonts/Inter/Inter_24pt-ExtraLight.ttf"),
    "Inter_24pt-ExtraLightItalic": require("../assets/fonts/Inter/Inter_24pt-ExtraLightItalic.ttf"),
    "Inter_24pt-Italic": require("../assets/fonts/Inter/Inter_24pt-Italic.ttf"),
    "Inter_24pt-Light": require("../assets/fonts/Inter/Inter_24pt-Light.ttf"),
    "Inter_24pt-LightItalic": require("../assets/fonts/Inter/Inter_24pt-LightItalic.ttf"),
    "Inter_24pt-Medium": require("../assets/fonts/Inter/Inter_24pt-Medium.ttf"),
    "Inter_24pt-MediumItalic": require("../assets/fonts/Inter/Inter_24pt-MediumItalic.ttf"),
    "Inter_24pt-Regular": require("../assets/fonts/Inter/Inter_24pt-Regular.ttf"),
    "Inter_24pt-SemiBold": require("../assets/fonts/Inter/Inter_24pt-SemiBold.ttf"),
    "Inter_24pt-SemiBoldItalic": require("../assets/fonts/Inter/Inter_24pt-SemiBoldItalic.ttf"),
    "Inter_24pt-Thin": require("../assets/fonts/Inter/Inter_24pt-Thin.ttf"),
    "Inter_24pt-ThinItalic": require("../assets/fonts/Inter/Inter_24pt-ThinItalic.ttf"),

    "Inter_28pt-Bold": require("../assets/fonts/Inter/Inter_28pt-Bold.ttf"),
    "Inter_28pt-BoldItalic": require("../assets/fonts/Inter/Inter_28pt-BoldItalic.ttf"),
    "Inter_28pt-ExtraBold": require("../assets/fonts/Inter/Inter_28pt-ExtraBold.ttf"),
    "Inter_28pt-ExtraBoldItalic": require("../assets/fonts/Inter/Inter_28pt-ExtraBoldItalic.ttf"),
    "Inter_28pt-ExtraLight": require("../assets/fonts/Inter/Inter_28pt-ExtraLight.ttf"),
    "Inter_28pt-ExtraLightItalic": require("../assets/fonts/Inter/Inter_28pt-ExtraLightItalic.ttf"),
    "Inter_28pt-Italic": require("../assets/fonts/Inter/Inter_28pt-Italic.ttf"),
    "Inter_28pt-Light": require("../assets/fonts/Inter/Inter_28pt-Light.ttf"),
    "Inter_28pt-LightItalic": require("../assets/fonts/Inter/Inter_28pt-LightItalic.ttf"),
    "Inter_28pt-Medium": require("../assets/fonts/Inter/Inter_28pt-Medium.ttf"),
    "Inter_28pt-MediumItalic": require("../assets/fonts/Inter/Inter_28pt-MediumItalic.ttf"),
    "Inter_28pt-Regular": require("../assets/fonts/Inter/Inter_28pt-Regular.ttf"),
    "Inter_28pt-SemiBold": require("../assets/fonts/Inter/Inter_28pt-SemiBold.ttf"),
    "Inter_28pt-SemiBoldItalic": require("../assets/fonts/Inter/Inter_28pt-SemiBoldItalic.ttf"),
    "Inter_28pt-Thin": require("../assets/fonts/Inter/Inter_28pt-Thin.ttf"),
    "Inter_28pt-ThinItalic": require("../assets/fonts/Inter/Inter_28pt-ThinItalic.ttf"),
  });

  useEffect(() => {
    console.log("Font loading status:", loaded);
  }, [loaded]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PlaylistProvider>
          <AccentColorProvider>
            <AppContent />
          </AccentColorProvider>
        </PlaylistProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
