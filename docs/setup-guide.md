# Setup Guide

This guide covers the setup and configuration for the Chords app, including Firebase, Firestore, and development environment setup.

## Table of Contents

- [Firebase Setup](#firebase-setup)
- [Development Environment](#development-environment)
- [Database Structure](#database-structure)
- [Production Deployment](#production-deployment)
- [Troubleshooting](#troubleshooting)

---

<details>
<summary><h2 id="firebase-setup">Firebase Setup</h2></summary>

### Overview

The Chords app uses Firebase for authentication and Firestore for data storage. This guide covers the complete setup process.

### Status: ✅ COMPLETE

The Firestore setup has been completed successfully! The user authentication and playlist functionality are now working properly.

### What Was Fixed

1. **User ID Mismatch**: The app was using Google Sign-In user ID instead of Firebase Auth user ID
2. **Firebase Security Rules**: Applied proper security rules to allow authenticated users to access their data
3. **Authentication Flow**: Fixed the sign-in process to use the correct Firebase Auth user ID

### Current Functionality

✅ **User Authentication**: Google Sign-In with Firebase Auth integration  
✅ **User Profile Creation**: Automatic user document creation in Firestore  
✅ **Default Playlist**: "Liked Songs" playlist created automatically  
✅ **Add/Remove Songs**: + button functionality in search results  
✅ **Visual Feedback**: Heart icon, haptic feedback, success messages

## Setup Instructions

### 1. Open Firebase Console

- Go to https://console.firebase.google.com/
- Select your project: `chords-app-razi`

### 2. Enable Firestore Database

- In the left sidebar, click on **Firestore Database**
- If not already enabled, click **Create database**
- Choose **Start in test mode** (we'll secure it with rules below)
- Select a location (recommended: same as your app users)

### 3. Configure Security Rules

- In Firestore Database, click on the **Rules** tab
- Replace the default rules with the content from `firestore.rules` file
- Click **Publish** to apply the rules

### 4. Test the Connection

- The rules in `firestore.rules` allow:
  - Users to read/write only their own user documents (`/users/{userId}`)
  - Users to read/write only their own playlists (`/users/{userId}/playlists/{playlistId}`)
  - All other access is denied

### 5. Verify Setup

After applying the rules, restart your app and try:

1. Sign in with Google
2. Search for a song
3. Add it to your "Liked Songs" playlist
4. Check the Firebase console to see the data

</details>

---

<details>
<summary><h2 id="development-environment">Development Environment</h2></summary>

### Prerequisites

- Node.js (Latest LTS version)
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see `.env.example`)
4. Run the development server: `npm start`

### Running on Device

Use the PowerShell script for quick Android deployment:

```powershell
.\run-on-pixel.ps1
```

### Environment Configuration

Create a `.env` file in the root directory with your Firebase configuration:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
# ... other Firebase config values
```

</details>

---

<details>
<summary><h2 id="database-structure">Database Structure</h2></summary>

### Users Collection

```
/users/{userId}
├── email: string
├── name: string
├── photo?: string
├── createdAt: timestamp
├── lastLogin: timestamp
└── /playlists/{playlistId}
    ├── id: string
    ├── name: string
    ├── isDefault: boolean
    ├── createdAt: timestamp
    └── songs: PlaylistSong[]
```

### Security Rules

The Firestore security rules ensure:

- Users can only access their own data
- Authenticated users required for all operations
- Proper validation of data structure

</details>

---

<details>
<summary><h2 id="troubleshooting">Troubleshooting</h2></summary>

### Common Issues

1. **Authentication fails**: Check Firebase configuration and API keys
2. **Firestore permission denied**: Verify security rules are properly deployed
3. **Build errors**: Ensure all dependencies are installed and up to date

### Debug Mode

Enable debug logging by setting:

```typescript
// In your app initialization
if (__DEV__) {
  console.log("Debug mode enabled");
}
```

</details>

---

<details>
<summary><h2 id="production-deployment">Production Deployment</h2></summary>

### Build Configuration

1. Update `app.json` with production settings
2. Configure EAS build profiles in `eas.json`
3. Set up production Firebase project
4. Update environment variables for production

### Security Checklist

- [ ] Firebase security rules properly configured
- [ ] API keys restricted to specific domains/apps
- [ ] Sensitive data properly encrypted
- [ ] User data access properly restricted

</details>

---

## Related Files

- `firebaseConfig.ts` - Firebase configuration
- `firestore.rules` - Firestore security rules
- `.env.example` - Environment variable template
- `app.json` - Expo configuration
- `eas.json` - EAS Build configuration
