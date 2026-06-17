# SharjahGuard Pro — Setup Guide
## Get running on your Android in 15 minutes

---

## STEP 1 — Install tools on your PC (one time)

```bash
# Install Node.js from https://nodejs.org (LTS version)
# Then install Expo CLI:
npm install -g expo-cli eas-cli
```

---

## STEP 2 — Get your API keys (do all at once)

### A) HERE Maps API Key (FREE)
1. Go to https://developer.here.com
2. Sign up → Create new project
3. Generate API Key
4. Copy the key

### B) Supabase (FREE)
1. Go to https://supabase.com
2. New project → choose a region near UAE (Frankfurt or Mumbai)
3. Settings → API → copy:
   - Project URL
   - anon/public key
4. Go to SQL Editor → paste contents of `supabase_schema.sql` → Run

### C) Claude API Key
1. Go to https://console.anthropic.com
2. API Keys → Create new key
3. Copy the key

### D) RevenueCat (FREE to start)
1. Go to https://revenuecat.com
2. New project → Android
3. Copy Public API Key

---

## STEP 3 — Add your keys

Open `src/constants/index.js` and replace:

```js
export const CONFIG = {
  HERE_API_KEY: 'YOUR_HERE_API_KEY',        // ← paste here
  SUPABASE_URL: 'YOUR_SUPABASE_URL',        // ← paste here
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',  // ← paste here
  CLAUDE_API_KEY: 'YOUR_CLAUDE_API_KEY',    // ← paste here
  REVENUECAT_PUBLIC_KEY: 'YOUR_REVENUECAT_PUBLIC_KEY',  // ← paste here
};
```

---

## STEP 4 — Install & Run

```bash
# Navigate to project folder
cd SharjahGuardPro

# Install dependencies (takes 2-3 minutes)
npm install

# Start Expo
npx expo start
```

A QR code will appear in the terminal.

---

## STEP 5 — Test on your Android

1. Install **Expo Go** from Google Play Store
2. Open Expo Go on your phone
3. Tap **Scan QR Code**
4. Scan the QR code from your PC terminal
5. App loads on your phone — done! ✅

---

## STEP 6 — Build real APK (when ready)

```bash
# Login to Expo
eas login

# Configure build
eas build:configure

# Build APK for Android
eas build --platform android --profile preview

# Download APK from the link provided
# Install directly on your phone
```

---

## OBD-II Setup

1. Buy an **ELM327 v1.5 Bluetooth LE** adapter (AED 35-80 on Amazon.ae / Noon)
2. Plug into your car's OBD-II port (under dashboard, driver side)
3. In app → the app will auto-scan and connect
4. Fuel level reads automatically from your car's ECU

---

## Features summary

| Feature | Status |
|---|---|
| GPS speed tracking | ✅ |
| HERE Maps speed limits | ✅ (needs API key) |
| Speed camera alerts (Sharjah) | ✅ built-in database |
| Salik gate alerts | ✅ built-in database |
| School zone detection | ✅ built-in database |
| Lane guidance HUD | ✅ |
| Speed-based lane recommendation | ✅ |
| Community reporting | ✅ (needs Supabase) |
| OBD-II fuel tracking | ✅ (needs adapter) |
| Gas station finder | ✅ |
| 9-language voice | ✅ |
| Basic plan (free) | ✅ |
| Premium plan (AED 29.99) | ✅ (needs RevenueCat) |

---

## Troubleshooting

**"Metro bundler not starting"**
```bash
npx expo start --clear
```

**"Location permission denied"**
→ On phone: Settings → Apps → Expo Go → Permissions → Location → Allow all the time

**"OBD not connecting"**
→ Make sure you bought BLE (Bluetooth Low Energy) version, not classic Bluetooth
→ Check adapter is plugged in and car ignition is on

---

Built for Sharjah & UAE roads 🇦🇪
