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
  GoogleAuthProvider,
  signInWithCredential,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "../firebaseConfig";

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

  // Check if user is already signed in when app starts
  useEffect(() => {
    checkCurrentUser();

    // Optional: Listen to Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        console.log("Firebase user:", firebaseUser.email);
      } else {
        console.log("No Firebase user");
      }
    });

    return unsubscribe; // Cleanup listener
  }, []);
  const checkCurrentUser = async () => {
    try {
      const userInfo = await GoogleSignin.getCurrentUser();
      if (userInfo) {
        setUser({
          id: userInfo.user.id,
          name: userInfo.user.name || "",
          email: userInfo.user.email,
          photo: userInfo.user.photo || undefined,
        });
      }
    } catch (error) {
      console.log("Error checking current user:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const signIn = async () => {
    try {
      setIsLoading(true);

      // Check if users' device has google play services
      await GoogleSignin.hasPlayServices();

      // Initiate signIn process
      const response = await GoogleSignin.signIn();

      if (response.type === "success") {
        const userData: User = {
          id: response.data.user.id,
          name: response.data.user.name || "",
          email: response.data.user.email,
          photo: response.data.user.photo || undefined,
        };

        setUser(userData);

        // Process user data if needed (for server validation, etc.)
        if (response.data.idToken) {
          await processUserData(response.data.idToken, response.data.user);

          // Sign into Firebase with Google credentials
          const credential = GoogleAuthProvider.credential(
            response.data.idToken
          );
          await signInWithCredential(auth, credential);
          console.log("Successfully signed into Firebase!");
        }
      } else {
        // User cancelled the sign-in
        console.log("User cancelled sign-in");
      }
    } catch (error: any) {
      console.log("Sign in error:", JSON.stringify(error, null, 2));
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
      await firebaseSignOut(auth);
      setUser(null);
    } catch (error) {
      console.log("Sign out error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  // Placeholder function for processing user data
  const processUserData = async (idToken: string, user: GoogleUser["user"]) => {
    // TODO: Implement server call to validate token and process user data
    console.log("Processing user data:", { idToken, user });
  };

  const value: AuthContextType = {
    user,
    isLoading,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
