import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { OfflineBanner } from '@/components/OfflineBanner';
import { initializeDatabase } from '@/db/client';
import { configureNotificationHandler } from '@/services/notifications';
import {
  asyncStoragePersister,
  QUERY_CACHE_MAX_AGE_MS,
  queryClient,
  setupQueryOnlineManager,
} from '@/services/queryClient';
import { restoreSession } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { store } from '@/store';
import { ThemeProvider, useAppTheme } from '@/theme/ThemeProvider';

void SplashScreen.preventAutoHideAsync();
configureNotificationHandler();

function RootNavigator() {
  const dispatch = useAppDispatch();
  const { token, isRestoring } = useAppSelector((state) => state.auth);
  const { isDark, isThemeReady, colors, commonStyles } = useAppTheme();
  const [isDbReady, setIsDbReady] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      setupQueryOnlineManager();
      await Promise.all([
        initializeDatabase()
          .catch((error: unknown) => {
            console.warn('Database initialization failed:', error);
          })
          .finally(() => {
            setIsDbReady(true);
          }),
        dispatch(restoreSession()),
      ]);
    }

    void bootstrap();
  }, [dispatch]);

  const isReady = !isRestoring && isDbReady && isThemeReady;

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const frameId = requestAnimationFrame(() => {
      SplashScreen.hide();
    });

    return () => cancelAnimationFrame(frameId);
  }, [isReady]);

  if (!isReady) {
    return (
      <View
        key="boot"
        style={[commonStyles.flex1, { backgroundColor: colors.background }]}
      />
    );
  }

  return (
    <View
      key="app"
      style={[commonStyles.flex1, { backgroundColor: colors.background }]}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <OfflineBanner />

      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={!token}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={Boolean(token)}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ title: 'Product Detail' }} />
          <Stack.Screen name="pantry-form" options={{ title: 'Add Pantry Item' }} />
          <Stack.Screen name="scanner" options={{ title: 'Scan Barcode' }} />
        </Stack.Protected>
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{
              persister: asyncStoragePersister,
              maxAge: QUERY_CACHE_MAX_AGE_MS,
            }}
          >
            <ThemeProvider>
              <RootNavigator />
            </ThemeProvider>
          </PersistQueryClientProvider>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
