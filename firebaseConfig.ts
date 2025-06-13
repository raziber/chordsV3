// Firebase configuration for React Native Firebase
console.log("🔥 Firebase config loading...");

// Import Firebase app and auth using modern API
import { getApp } from "@react-native-firebase/app";
import { getAuth } from "@react-native-firebase/auth";

// Check if Firebase is initialized using modern API
try {
  // This should work if google-services.json is properly configured
  const app = getApp();
  console.log("🔥 Firebase app found:", app.name);
  console.log("🔥 Project ID:", app.options.projectId);
} catch (error: any) {
  console.log("❌ Firebase app not found, error:", error?.message || error);
}

// Test auth module using modern API
try {
  const authInstance = getAuth();
  console.log("🔥 Auth instance created successfully");
} catch (error: any) {
  console.log("❌ Auth instance creation failed:", error?.message || error);
}

// Export both old and new APIs for compatibility
import auth from "@react-native-firebase/auth";
export { auth, getAuth };
