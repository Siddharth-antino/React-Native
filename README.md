# Pantry & Grocery Tracker

A mobile-first **Pantry & Grocery Tracker** built with **Expo SDK 57**, **React Native**, and **TypeScript (`strict: true`)**. Browse grocery products online or from persisted offline cache, scan product barcodes via Open Food Facts, manage local pantry inventory in an encrypted SQLCipher SQLite database, and receive local notifications 1 day before items expire.

---

## Screenshots

| Login | Catalogue | My Pantry |
| :---: | :---: | :---: |
| <img src="docs/screenshots/login.jpg" width="220" alt="Login screen" /> | <img src="docs/screenshots/catalogue.jpg" width="220" alt="Catalogue screen" /> | <img src="docs/screenshots/pantry.jpg" width="220" alt="My Pantry screen" /> |

| Add Pantry Item | Barcode Scanner |
| :---: | :---: |
| <img src="docs/screenshots/pantry-form.jpg" width="220" alt="Add Pantry Item screen" /> | <img src="docs/screenshots/scanner.jpg" width="220" alt="Barcode Scanner screen" /> |

---

## Tech Stack

- **Framework & Navigation:** Expo SDK 57, Expo Router (Stack + Bottom Tabs)
- **Language & State:** TypeScript (`strict: true`), Redux Toolkit (Auth), TanStack React Query + AsyncStorage persistence
- **Networking & Offline:** Axios interceptors, `@react-native-community/netinfo` offline detection
- **Lists, Forms & Validation:** `@shopify/flash-list`, `react-hook-form`, `zod`, `@expo/ui/community/datetime-picker`
- **Local Encrypted Storage & Auth:** `expo-sqlite` + `drizzle-orm` + **SQLCipher** (`useSQLCipher: true`), `react-native-keychain`, `@react-native-async-storage/async-storage`
- **Native Capabilities & Animations:** `expo-camera` (Barcode Scanner + Open Food Facts API), `expo-image-picker` (Pantry item photos), `expo-notifications`, `react-native-gesture-handler`, `react-native-reanimated`
- **Testing & Linting:** Jest (`jest-expo`), ESLint (`npx expo lint`), TypeScript (`npx tsc --noEmit`)

---

## Setup Steps

> **Important:** This app uses custom native modules (`react-native-keychain`, SQLCipher `expo-sqlite`, `expo-camera`, `expo-notifications`, `@expo/ui`). Use an **Android/iOS Development Build** rather than Expo Go.

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Default API URLs in `.env`:

```env
EXPO_PUBLIC_DUMMYJSON_API_URL=https://dummyjson.com
EXPO_PUBLIC_OPEN_FOOD_FACTS_API_URL=https://world.openfoodfacts.org
```

### 3. Build & Run (Android Development Build)

Generate native projects via Expo Continuous Native Generation (CNG) and run on an attached Android device or emulator:

```bash
npx expo prebuild --platform android
npx expo run:android
```

Or build a development client via EAS:

```bash
npx eas-cli@latest build --profile development --platform android
```

To start Metro independently on subsequent runs:

```bash
npx expo start --dev-client
```

### 4. Demo Login Credentials

- **Email:** `test@gmail.com`
- **Password:** `test1234`

---

## Verification Commands

```bash
npm test              # Run Jest unit tests (7 suites / 37 tests)
npx tsc --noEmit      # Run TypeScript strict typecheck
npx expo lint         # Run ESLint
```

---

## Project Structure

```text
src/
├── api/          # Axios clients, DummyJSON & Open Food Facts APIs
├── app/          # Expo Router screens (_layout, login, (tabs), product/[id], pantry-form, scanner)
├── components/   # OfflineBanner, ScreenState, SwipeablePantryCard
├── config/       # Environment variable validation
├── db/           # Drizzle schema, SQLCipher SQLite client & migration, pantryRepository
├── hooks/        # useDebounce, useNetworkStatus
├── services/     # tokenStorage (Keychain + DB key), queryClient, preferencesStorage, notifications, productCache
├── store/        # Redux Toolkit authSlice, store, typed hooks
├── styles/       # Per-screen StyleSheet modules
├── theme/        # Design tokens & common styles
└── utils/        # Zod schemas, date/quantity/stock validation helpers
__tests__/        # Jest unit test suites
```
