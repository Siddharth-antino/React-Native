import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { OfflineBanner } from '@/components/OfflineBanner';
import {
  asyncStoragePersister,
  QUERY_CACHE_MAX_AGE_MS,
  queryClient,
  setupQueryOnlineManager,
} from '@/services/queryClient';
import { restoreSession } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { store } from '@/store';
import { commonStyles } from '@/theme';

void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const dispatch = useAppDispatch();
  const { token, isRestoring } = useAppSelector((state) => state.auth);

  useEffect(() => {
    void dispatch(restoreSession());
    setupQueryOnlineManager();
  }, [dispatch]);

  useEffect(() => {
    if (!isRestoring) {
      void SplashScreen.hideAsync();
    }
  }, [isRestoring]);

  return (
    <View style={commonStyles.flex1}>
      <OfflineBanner />

      <Stack>
        <Stack.Protected guard={!token}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={Boolean(token)}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ title: 'Product Detail' }} />
        </Stack.Protected>
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={commonStyles.flex1}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{
              persister: asyncStoragePersister,
              maxAge: QUERY_CACHE_MAX_AGE_MS,
            }}
          >
            <RootNavigator />
          </PersistQueryClientProvider>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
