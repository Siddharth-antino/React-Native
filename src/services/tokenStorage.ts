import { TurboModuleRegistry } from 'react-native';

const KEYCHAIN_SERVICE = 'com.pantrytracker.auth';
let memoryFallbackToken: string | null = null;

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
