# Tagum WiFi Mobile App

## Setup

1. Install dependencies

```bash
npm install
```

2. Configure the Laravel backend

Create an Expo env file such as `.env.local`:

```bash
EXPO_PUBLIC_API_BASE_URL=https://your-laravel-host
EXPO_PUBLIC_MOBILE_API_TOKEN=
```

Notes:

- `EXPO_PUBLIC_API_BASE_URL` may be either the Laravel site root like `https://your-laravel-host` or the direct API base like `https://your-laravel-host/api`.
- `EXPO_PUBLIC_MOBILE_API_TOKEN` is optional. If `/api/user/voucher` is protected, the app can fall back to Laravel's public `/portal/user-voucher` lookup route.
- The Laravel backend must expose the mobile endpoints under `/api` and the mock checkout page under `/payment/mock`.

3. Start the app

```bash
npx expo start
```

## Current backend wiring

When `EXPO_PUBLIC_API_BASE_URL` is configured, the app uses Laravel for:

- Hotspot account registration
- Voucher plan loading
- Payment initiation
- Voucher lookup and issued-code status sync
- Announcements
- Barangays
- Directory offices
- Services
- Emergency alerts and guides
- Tourism places

Device-local behavior still remains for:

- WiFi transport detection
- AsyncStorage-backed local preferences and cached snapshots
- Native hotspot joining and captive portal behavior
