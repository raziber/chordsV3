import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  GoogleSignin,
  type User as GoogleUser,
} from "@react-native-google-signin/google-signin";
import {
  getAuth,
  onAuthStateChanged,
  signInWithCredential,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
} from "@react-native-firebase/auth";
// Import Firebase config to ensure Firebase is initialized
import "../firebaseConfig";

interface User {
  id: string;
  name: string;
  email: string;
  photo?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    console.log("🚀 AuthProvider useEffect starting...");

    // Note: Google Sign-In is configured in RootLayout
    console.log("📱 Google Sign-In should already be configured");

    checkCurrentUser();
    console.log("🔥 Setting up Firebase auth state listener...");
    try {
      const authInstance = getAuth();
      const unsubscribe = onAuthStateChanged(authInstance, (firebaseUser) => {
        if (firebaseUser) {
          console.log("🔥 Firebase user:", firebaseUser.email);
        } else {
          console.log("🔥 No Firebase user");
        }
      });

      return unsubscribe;
    } catch (error: any) {
      console.log(
        "❌ Failed to set up auth state listener:",
        error?.message || error
      );
      return () => {}; // Return empty cleanup function
    }
  }, []);
  const checkCurrentUser = async () => {
    console.log("🔍 Checking current user...");
    try {
      const userInfo = await GoogleSignin.getCurrentUser();
      if (userInfo) {
        console.log("✅ Found existing Google user:", userInfo.user.email);
        setUser({
          id: userInfo.user.id,
          name: userInfo.user.name || "",
          email: userInfo.user.email,
          photo: userInfo.user.photo || undefined,
        });
      } else {
        console.log("ℹ️ No existing Google user found");
      }
    } catch (error) {
      console.log("❌ Error checking current user:", error);
    } finally {
      console.log("✅ checkCurrentUser completed");
      setIsLoading(false);
    }
  };

  const signIn = async () => {
    try {
      setIsLoading(true);

      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      const { idToken, accessToken } = await GoogleSignin.getTokens();
      if (idToken && accessToken) {
        try {
          const authInstance = getAuth();
          const credential = GoogleAuthProvider.credential(
            idToken,
            accessToken
          );
          await signInWithCredential(authInstance, credential);

          setUser({
            id: response.data?.user?.id || "",
            name: response.data?.user?.name || "",
            email: response.data?.user?.email || "",
            photo: response.data?.user?.photo || undefined,
          });

          console.log("✅ Successfully signed into Firebase!");
          await processUserData(idToken, response.data?.user);
        } catch (firebaseError: any) {
          console.log(
            "❌ Firebase sign in error:",
            firebaseError?.message || firebaseError
          );
          // Still set user data from Google Sign-In even if Firebase fails
          setUser({
            id: response.data?.user?.id || "",
            name: response.data?.user?.name || "",
            email: response.data?.user?.email || "",
            photo: response.data?.user?.photo || undefined,
          });
        }
      } else {
        console.log("⚠️ Missing tokens for credential generation.");
      }
    } catch (error: any) {
      console.log("❌ Sign in error:", JSON.stringify(error, null, 2));
      if (error.code) {
        console.log("Error code:", error.code);
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  const signOut = async () => {
    try {
      setIsLoading(true);
      await GoogleSignin.signOut();
      try {
        const authInstance = getAuth();
        await firebaseSignOut(authInstance);
        console.log("✅ Firebase sign out successful");
      } catch (firebaseError: any) {
        console.log(
          "❌ Firebase sign out error:",
          firebaseError?.message || firebaseError
        );
        // Continue with Google sign out even if Firebase fails
      }

      setUser(null);
    } catch (error) {
      console.log("Sign out error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const processUserData = async (idToken: string, user: any) => {
    console.log("Processing user data:", { idToken, user });
    // Optional: send idToken to your server for validation
  };

  const value: AuthContextType = {
    user,
    isLoading,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
