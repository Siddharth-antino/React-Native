# Pantry & Grocery Tracker

A mobile-first **Pantry & Grocery Tracker** built with **Expo SDK 57**, **React Native**, and **TypeScript (`strict: true`)**. Browse grocery products online or from persisted offline cache, scan product barcodes via Open Food Facts, manage local pantry inventory in an encrypted SQLCipher SQLite database, and receive local notifications 1 day before items expire.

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

## Screenshots

Capture screenshots from a real Android device or emulator and save them under `docs/screenshots/` to display them here:

| Login | Catalogue & Stock | Product Detail |
| :---: | :---: | :---: |
| _Add `docs/screenshots/login.png`_ | _Add `docs/screenshots/catalogue.png`_ | _Add `docs/screenshots/product-detail.png`_ |

| My Pantry (Swipe Delete) | Add / Edit Form & Calendar | Barcode Scanner |
| :---: | :---: | :---: |
| _Add `docs/screenshots/pantry.png`_ | _Add `docs/screenshots/pantry-form.png`_ | _Add `docs/screenshots/scanner.png`_ |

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

---

## Feature Checklist

### Done (Core Requirements)

- [x] **Navigation:** Expo Router Stack + Bottom Tabs (`Catalogue`, `My Pantry`) + protected auth routes
- [x] **Authentication & Secure Storage:** Login form validated with `react-hook-form` + `zod`, session token persisted in `react-native-keychain`
- [x] **Catalogue Tab:** DummyJSON Products API via React Query with persisted offline cache, `FlashList` infinite scroll (`limit` & `skip`), debounced search, sort by name/price saved in `AsyncStorage`, and live stock display
- [x] **Product Detail Screen:** Product image, price, description, remaining available stock calculation, and prefilled **Add to pantry** flow
- [x] **Add / Edit Pantry Form:** `react-hook-form` + `zod` validation (`name`, `quantity >= 1`, catalogue stock limit enforcement, future `expiryDate`), Material 3 calendar DatePicker + quick day chips
- [x] **My Pantry Tab (Encrypted SQLite):** Local CRUD with `expo-sqlite` + `drizzle-orm` encrypted via **SQLCipher** (`useSQLCipher: true`, Keychain-managed passphrase)
- [x] **Gestures & Animations:** Swipe-left card deletion using `react-native-gesture-handler` with Reanimated fade-out animation
- [x] **Barcode Scanner:** `expo-camera` scanner + Open Food Facts API lookup (`ean13`, `ean8`, `upc_a`, `upc_e`, `code128`, `code39`, `qr`), improved permission prompt, offline guard, and manual barcode/entry fallback
- [x] **Local Expiry Notifications:** `expo-notifications` reminder scheduled 1 day before expiry, rescheduled on edit, and cancelled on delete
- [x] **Offline Support & Screen States:** NetInfo offline banner, cached data availability offline, disabled network-only actions with clear messaging, and clean loading/empty/error states on every screen
- [x] **Unit Tests:** 7 Jest test suites (37 unit tests) covering validation, repository stock logic, API request builders, preferences storage, Redux auth slice, notifications, and Open Food Facts parsing
- [x] **Bonus — Dark Mode:** Runtime light/dark theme toggle persisted in `AsyncStorage` across all screens, tabs, and headers
- [x] **Bonus — Pantry Item Photo:** Attach, capture, or remove item photos via `expo-image-picker`
- [x] **Bonus — Skeleton Loaders:** Animated Reanimated loading skeletons for Catalogue and Product Detail

### Not Done Yet

- [ ] **Real Device Screenshots:** Capture and link real Android device screenshots in `docs/screenshots/`
