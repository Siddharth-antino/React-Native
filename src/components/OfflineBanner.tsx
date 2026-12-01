import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { componentStyles } from '@/styles/components.styles';

export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();

  if (!isOffline) {
    return null;
  }

  return (
    <SafeAreaView edges={['top']} style={componentStyles.offlineSafeArea}>
      <View style={componentStyles.offlineBanner}>
        <SymbolView
          name={{ ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' }}
          tintColor="#ffffff"
          size={16}
        />
        <Text style={componentStyles.offlineText}>
          You are offline — showing saved data only
        </Text>
      </View>
    </SafeAreaView>
  );
}
