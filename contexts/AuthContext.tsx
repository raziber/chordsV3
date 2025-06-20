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
import { PlaylistService } from "@/services/playlistService";
// Import Firebase config to ensure Firebase is initialized
import "../config/firebaseConfig";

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
    checkCurrentUser();
    try {
      const authInstance = getAuth();
      const unsubscribe = onAuthStateChanged(authInstance, (firebaseUser) => {
        if (firebaseUser) {
          // Update user state with Firebase Auth user ID
          setUser({
            id: firebaseUser.uid, // Use Firebase Auth user ID
            name: firebaseUser.displayName || "",
            email: firebaseUser.email || "",
            photo: firebaseUser.photoURL || undefined,
          });
        } else {
          setUser(null);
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
      // Check Firebase Auth user first (more reliable)
      const authInstance = getAuth();
      const firebaseUser = authInstance.currentUser;
      if (firebaseUser) {
        setUser({
          id: firebaseUser.uid, // Use Firebase Auth user ID
          name: firebaseUser.displayName || "",
          email: firebaseUser.email || "",
          photo: firebaseUser.photoURL || undefined,
        });
      } else {
        // Fallback to Google Sign-In check
        const userInfo = await GoogleSignin.getCurrentUser();
        if (userInfo) {
          console.log(
            "⚠️ Google user found but no Firebase user - may need re-authentication"
          );
        }
      }
    } catch (error) {
      console.log("❌ Error checking current user:", error);
    } finally {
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
          const firebaseUserCredential = await signInWithCredential(
            authInstance,
            credential
          );

          // Use Firebase Auth user ID, not Google user ID
          const firebaseUserId = firebaseUserCredential.user?.uid || "";

          const userData = {
            id: firebaseUserId, // Use Firebase Auth user ID
            name: response.data?.user?.name || "",
            email: response.data?.user?.email || "",
            photo: response.data?.user?.photo || undefined,
          };
          setUser(userData);

          // Initialize user playlists data
          const userId = firebaseUserId;
          const userEmail = response.data?.user?.email || "";
          const userName = response.data?.user?.name || "";

          try {
            await PlaylistService.initializeUserData(
              userId,
              userEmail,
              userName
            );
            console.log("✅ User playlist data initialized successfully!");
          } catch (playlistError: any) {
            console.log(
              "❌ Error initializing playlist data:",
              playlistError?.message
            );
            // Continue even if playlist initialization fails
          }
          await processUserData(idToken, response.data?.user);
        } catch (firebaseError: any) {
          console.log("❌ Firebase sign in error:", firebaseError?.message);

          // Still set user data from Google Sign-In even if Firebase fails
          const fallbackUserData = {
            id: response.data?.user?.id || "",
            name: response.data?.user?.name || "",
            email: response.data?.user?.email || "",
            photo: response.data?.user?.photo || undefined,
          };
          setUser(fallbackUserData);
        }
      } else {
        console.log("⚠️ Missing tokens for credential generation");
      }
    } catch (error: any) {
      console.log("❌ Sign in error:", error?.message || error);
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
