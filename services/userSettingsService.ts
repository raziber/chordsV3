/**
 * User Settings Service
 *
 * Simple service for managing user design settings in Firebase.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "@react-native-firebase/firestore";

// ======================= Types =======================
export interface ScaleSettings {
  textScale: number;
  chordScale: number;
}

export interface UserSettings {
  scaleSettings: ScaleSettings;
  accentColor: string;
  updatedAt: Date;
}

// ======================= Constants =======================
const USERS_COLLECTION = "users";
const DEFAULT_SCALE_SETTINGS: ScaleSettings = {
  textScale: 1.0,
  chordScale: 1.0,
};
export const DEFAULT_ACCENT_COLOR = "#ff4081";

// ======================= Service Functions =======================
const db = getFirestore();

/**
 * Gets user scale settings from Firestore
 */
export const getScaleSettings = async (
  userId: string
): Promise<ScaleSettings> => {
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      if (data?.settings?.scaleSettings) {
        return data.settings.scaleSettings;
      }
    }

    return DEFAULT_SCALE_SETTINGS;
  } catch (error) {
    throw new Error(
      `getScaleSettings failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

/**
 * Updates user scale settings in Firestore
 */
export const updateScaleSettings = async (
  userId: string,
  scaleSettings: ScaleSettings
): Promise<void> => {
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);

    await setDoc(
      userRef,
      {
        settings: {
          scaleSettings,
          updatedAt: serverTimestamp(),
        },
      },
      { merge: true }
    );
  } catch (error) {
    throw new Error(
      `updateScaleSettings failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

/**
 * Gets user accent color from Firestore
 */
export const getAccentColor = async (userId: string): Promise<string> => {
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      if (data?.settings?.accentColor) {
        return data.settings.accentColor;
      }
    }

    return DEFAULT_ACCENT_COLOR;
  } catch (error) {
    throw new Error(
      `getAccentColor failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

/**
 * Updates user accent color in Firestore
 */
export const updateAccentColor = async (
  userId: string,
  accentColor: string
): Promise<void> => {
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);

    await setDoc(
      userRef,
      {
        settings: {
          accentColor,
          updatedAt: serverTimestamp(),
        },
      },
      { merge: true }
    );
  } catch (error) {
    throw new Error(
      `updateAccentColor failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};
