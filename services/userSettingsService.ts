/**
 * User Settings Service
 *
 * Manages user preferences and settings in Firebase Firestore.
 * Handles scale settings for chord visualization and other user preferences.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "@react-native-firebase/firestore";

// ======================= Types =======================
export interface ScaleSettings {
  textScale: number;
  chordScale: number;
}

export interface UserSettings {
  scaleSettings: ScaleSettings;
  updatedAt: Date;
}

// ======================= Constants =======================
const USERS_COLLECTION = "users";
const DEFAULT_SCALE_SETTINGS: ScaleSettings = {
  textScale: 1.0,
  chordScale: 1.0,
};

// ======================= Service Class =======================
export class UserSettingsService {
  private static db = getFirestore();

  /**
   * Gets user settings from Firestore
   */
  static async getUserSettings(userId: string): Promise<UserSettings> {
    try {
      // Store settings in the user document: /users/{userId}
      const userRef = doc(this.db, USERS_COLLECTION, userId);
      const docSnap = await getDoc(userRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && data.settings) {
          return {
            scaleSettings:
              data.settings.scaleSettings || DEFAULT_SCALE_SETTINGS,
            updatedAt: data.settings.updatedAt?.toDate() || new Date(),
          };
        }
      }

      // Return default settings if no document exists or no settings field
      return {
        scaleSettings: DEFAULT_SCALE_SETTINGS,
        updatedAt: new Date(),
      };
    } catch (error) {
      throw new Error(
        `getUserSettings failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Updates user scale settings in Firestore
   */
  static async updateScaleSettings(
    userId: string,
    scaleSettings: ScaleSettings
  ): Promise<void> {
    try {
      // Store settings in the user document: /users/{userId}
      const userRef = doc(this.db, USERS_COLLECTION, userId);

      // Use merge to only update the settings field, not overwrite the entire document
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
  }

  /**
   * Gets only scale settings from Firestore
   */
  static async getScaleSettings(userId: string): Promise<ScaleSettings> {
    try {
      const userSettings = await this.getUserSettings(userId);
      return userSettings.scaleSettings;
    } catch (error) {
      throw new Error(
        `getScaleSettings failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }
}

// ======================= Function Exports (for backward compatibility) =======================
export const getUserSettings =
  UserSettingsService.getUserSettings.bind(UserSettingsService);
export const updateScaleSettings =
  UserSettingsService.updateScaleSettings.bind(UserSettingsService);
export const getScaleSettings =
  UserSettingsService.getScaleSettings.bind(UserSettingsService);

export default UserSettingsService;
