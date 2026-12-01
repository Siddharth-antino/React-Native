import { useNetInfo } from '@react-native-community/netinfo';

export function isNetworkOffline(
  isConnected: boolean | null,
  isInternetReachable: boolean | null,
): boolean {
  return isConnected === false || isInternetReachable === false;
}

export function useNetworkStatus() {
  const netInfo = useNetInfo();
  const isOffline = isNetworkOffline(netInfo.isConnected, netInfo.isInternetReachable);

  return {
    isOffline,
    isOnline: !isOffline,
  };
}
