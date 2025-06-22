# Spotify API Integration Guide

## 🎯 Goal

Set up **Spotify Web API integration** for the ChordsApp React Native (Expo) project.

Deliverables:

- PKCE-based auth flow (no client secret in app)
- API helper for authorized requests
- Central constants file
- Test button on home screen for `/me` API call

---

## 📌 **Important**

👉 **Before you start:**

- **Read the official Spotify documentation on PKCE flow:**
  [Spotify Authorization Code Flow with PKCE](https://developer.spotify.com/documentation/web-api/tutorials/code-flow-pkce)
- **Read the official Expo documentation:**
  [Expo AuthSession](https://docs.expo.dev/versions/latest/sdk/auth-session/)

---

## 📝 Tasks

### 1️⃣ OAuth Setup

✅ What to do:

- Implement `services/spotifyAuthService.ts`
- Use **Authorization Code Flow with PKCE**
- Handle:

  - Generate code verifier + code challenge (S256)
  - Build auth URL with required params
  - Launch Spotify auth
  - Handle `myapp://callback` redirect
  - Exchange code + verifier for tokens
  - Store tokens securely (AsyncStorage or SecureStore recommended)

✅ Expo config:

```json
{
  "expo": {
    "scheme": "myapp"
  }
}
```

Run:

```bash
npx uri-scheme add myapp
```

✅ Auth flow:

- Use `expo-auth-session` → `useAuthRequest`
- Build redirect URI using:

  ```ts
  makeRedirectUri({ scheme: "myapp" });
  ```

- Call:

  ```ts
  WebBrowser.maybeCompleteAuthSession();
  ```

✅ Token exchange request:

```
POST https://accounts.spotify.com/api/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code
code={code_from_redirect}
redirect_uri=myapp://callback
client_id=6ded5c5d171b419cab3b72fa0b24ec25
code_verifier={verifier}
```

➡ Response: `access_token`, `refresh_token`, `expires_in`

---

### 2️⃣ Constants File

✅ Create `constants/spotify.ts`

```ts
import { makeRedirectUri } from "expo-auth-session";

export const SPOTIFY_CLIENT_ID = "6ded5c5d171b419cab3b72fa0b24ec25";
export const SPOTIFY_REDIRECT_URI = makeRedirectUri({ scheme: "myapp" });
export const SPOTIFY_SCOPES = ["user-read-email"];
export const SPOTIFY_AUTH_ENDPOINT = "https://accounts.spotify.com/authorize";
export const SPOTIFY_TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
```

👉 Centralizes config for easy maintenance.

---

### 3️⃣ API Infrastructure

✅ What to do:

- Build helper to attach `Authorization: Bearer {access_token}`
- Handle token refresh:

```
POST https://accounts.spotify.com/api/token
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token
refresh_token={refresh_token}
client_id=6ded5c5d171b419cab3b72fa0b24ec25
```

---

### 4️⃣ UI: Test Button

✅ Add to **home screen** (`app/(tabs)/index.tsx`):

- Button: `Test Spotify API`
- On press:

  - If not logged in → start auth flow
  - If logged in → GET `https://api.spotify.com/v1/me`, display:

    - `id`
    - `display_name`
    - `email`

---

### 5️⃣ Documentation

✅ Update `docs/services-guide.md`:

- Describe `spotifyAuthService.ts` (what it does, example usage)
- Describe `constants/spotify.ts` (purpose + values)

---

## ⚠️ Notes

- Do **not** hardcode client secret — PKCE replaces the need for it.
- Use `myapp://callback` consistently across code and Spotify dashboard.
- The app is in **Development Mode** → only approved users can authenticate until production access is granted.

---

## 🌐 References

- [Spotify PKCE Guide](https://developer.spotify.com/documentation/web-api/tutorials/code-flow-pkce)
- [Expo AuthSession](https://docs.expo.dev/versions/latest/sdk/auth-session/)
