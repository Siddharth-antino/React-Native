import { TurboModuleRegistry } from 'react-native';

const KEYCHAIN_SERVICE = 'com.pantrytracker.auth';
const DB_KEYCHAIN_SERVICE = 'com.pantrytracker.db';
let memoryFallbackToken: string | null = null;
let memoryFallbackDbKey: string | null = null;

function generateEncryptionKey(): string {
  const bytes = new Uint8Array(32);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hasNativeKeychain(): boolean {
    return TurboModuleRegistry.get('RNKeychainManager') !== null;
}

export async function saveAuthToken(email: string, token: string): Promise<void> {
    if (!hasNativeKeychain()) {
        console.warn('RNKeychainManager not found (Expo Go). Using memory fallback.');
        memoryFallbackToken = token;
        return;
    }

    const Keychain = await import('react-native-keychain');
    await Keychain.setGenericPassword(email, token, {
        service: KEYCHAIN_SERVICE,
    });
}

export async function getAuthToken(): Promise<string | null> {
    if (!hasNativeKeychain()) {
        return memoryFallbackToken;
    }

    const Keychain = await import('react-native-keychain');
    const credentials = await Keychain.getGenericPassword({
        service: KEYCHAIN_SERVICE,
    });

    return credentials ? credentials.password : null;
}

export async function clearAuthToken(): Promise<void> {
    memoryFallbackToken = null;
    if (!hasNativeKeychain()) {
        return;
    }

    const Keychain = await import('react-native-keychain');
    await Keychain.resetGenericPassword({
        service: KEYCHAIN_SERVICE,
    });
}

export async function getOrCreateDatabaseKey(): Promise<string> {
    if (!hasNativeKeychain()) {
        if (!memoryFallbackDbKey) {
            memoryFallbackDbKey = generateEncryptionKey();
        }
        return memoryFallbackDbKey;
    }

    const Keychain = await import('react-native-keychain');
    const existing = await Keychain.getGenericPassword({
        service: DB_KEYCHAIN_SERVICE,
    });
    if (existing && existing.password) {
        return existing.password;
    }

    const generatedKey = generateEncryptionKey();
    await Keychain.setGenericPassword('pantry_db', generatedKey, {
        service: DB_KEYCHAIN_SERVICE,
    });
    return generatedKey;
}
