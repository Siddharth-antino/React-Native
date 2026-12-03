import {
  type BarcodeScanningResult,
  type BarcodeType,
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import { useIsFocused, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchProductByBarcode } from '@/api/openFoodFacts';
import { ScreenState } from '@/components/ScreenState';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { createScannerStyles } from '@/styles/scanner.styles';
import { spacing } from '@/theme';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';

const GROCERY_BARCODE_TYPES: BarcodeType[] = [
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'code128',
  'code39',
  'qr',
];

export default function ScannerScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { isOffline } = useNetworkStatus();
  const { colors, commonStyles } = useAppTheme();
  const scannerStyles = useThemedStyles(createScannerStyles);
  const [permission, requestPermission] = useCameraPermissions();

  const isLookingUpRef = useRef(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualBarcode, setManualBarcode] = useState('');
  const [scanStatus, setScanStatus] = useState<{ barcode: string; message: string } | null>(null);

  async function lookupBarcode(rawCode: string) {
    const code = rawCode.trim();
    if (!code || isLookingUpRef.current) {
      return;
    }

    if (isOffline) {
      setScanStatus({
        barcode: code,
        message: `Scanned ${code}. Online lookup is disabled while offline — enter details manually.`,
      });
      return;
    }

    isLookingUpRef.current = true;
    setIsLookingUp(true);
    setScanStatus(null);

    try {
      const result = await fetchProductByBarcode(code);
      if (result.found) {
        router.replace({
          pathname: '/pantry-form',
          params: {
            prefillName: result.name,
            ...(result.imageUri ? { prefillImageUri: result.imageUri } : {}),
          },
        });
        return;
      }

      setScanStatus({
        barcode: code,
        message: `No product found for barcode ${code}. Scan again or enter the item manually.`,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Barcode lookup failed.';
      setScanStatus({
        barcode: code,
        message: `${message} You can scan again or enter manually.`,
      });
    } finally {
      isLookingUpRef.current = false;
      setIsLookingUp(false);
    }
  }

  function handleBarcodeScanned(result: BarcodeScanningResult) {
    void lookupBarcode(result.data);
  }

  function handleManualEntry() {
    router.replace('/pantry-form');
  }

  if (!permission) {
    return <ScreenState variant="loading" title="Checking camera permission..." />;
  }

  const isScanningActive = isFocused && !isLookingUp && scanStatus === null && !cameraError;
  const canLookupManual = !isOffline && !isLookingUp && manualBarcode.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={scannerStyles.container}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <View style={scannerStyles.cameraSection}>
        {permission.granted && !cameraError ? (
          isFocused ? (
            <>
              <CameraView
                style={scannerStyles.camera}
                facing="back"
                enableTorch={torchEnabled}
                barcodeScannerSettings={{ barcodeTypes: GROCERY_BARCODE_TYPES }}
                onBarcodeScanned={isScanningActive ? handleBarcodeScanned : undefined}
                onMountError={(event) => setCameraError(event.message)}
              />

              <View style={scannerStyles.overlay} pointerEvents="box-none">
                <View style={scannerStyles.topActions}>
                  <Pressable
                    style={scannerStyles.torchButton}
                    onPress={() => setTorchEnabled((prev) => !prev)}
                  >
                    <SymbolView
                      name={{
                        ios: torchEnabled ? 'flashlight.on.fill' : 'flashlight.off.fill',
                        android: torchEnabled ? 'flashlight_on' : 'flashlight_off',
                        web: 'flashlight_on',
                      }}
                      tintColor="#ffffff"
                      size={16}
                    />
                    <Text style={scannerStyles.torchButtonText}>
                      {torchEnabled ? 'Torch On' : 'Torch Off'}
                    </Text>
                  </Pressable>
                </View>

                <View style={scannerStyles.scanFrameWrapper} pointerEvents="none">
                  <View style={scannerStyles.scanFrame} />
                  <Text style={scannerStyles.scanHint}>Align grocery barcode inside the frame</Text>
                </View>

                <View />
              </View>
            </>
          ) : null
        ) : (
          <View style={scannerStyles.permissionCard}>
            <View
              style={[
                scannerStyles.permissionIconCircle,
                cameraError && scannerStyles.permissionIconCircleError,
              ]}
            >
              <SymbolView
                name={{
                  ios: cameraError ? 'exclamationmark.triangle.fill' : 'camera.viewfinder',
                  android: cameraError ? 'error_outline' : 'photo_camera',
                  web: cameraError ? 'error_outline' : 'photo_camera',
                }}
                tintColor={cameraError ? '#f87171' : '#4ade80'}
                size={28}
              />
            </View>

            <View style={scannerStyles.permissionTextGroup}>
              <Text style={scannerStyles.permissionTitle}>
                {cameraError
                  ? 'Camera Unavailable'
                  : permission.canAskAgain
                    ? 'Camera Access Required'
                    : 'Camera Permission Blocked'}
              </Text>
              <Text style={scannerStyles.permissionMessage}>
                {cameraError
                  ? cameraError
                  : permission.canAskAgain
                    ? 'Allow camera access to scan product barcodes and prefill pantry details automatically.'
                    : 'Camera permission is turned off in device settings. Enable it in Settings or enter the barcode below.'}
              </Text>
            </View>

            {!cameraError ? (
              <View style={scannerStyles.permissionBadge}>
                <Text style={scannerStyles.permissionBadgeText}>
                  Camera is only used while scanning
                </Text>
              </View>
            ) : null}

            {cameraError ? (
              <Pressable
                style={[commonStyles.primaryButton, scannerStyles.permissionButton]}
                onPress={() => setCameraError(null)}
              >
                <Text style={commonStyles.primaryButtonText}>Retry Camera</Text>
              </Pressable>
            ) : permission.canAskAgain ? (
              <Pressable
                style={[commonStyles.primaryButton, scannerStyles.permissionButton]}
                onPress={() => void requestPermission()}
              >
                <Text style={commonStyles.primaryButtonText}>Allow Camera Access</Text>
              </Pressable>
            ) : (
              <Pressable
                style={[commonStyles.primaryButton, scannerStyles.permissionButton]}
                onPress={() => void Linking.openSettings()}
              >
                <Text style={commonStyles.primaryButtonText}>Open App Settings</Text>
              </Pressable>
            )}
          </View>
        )}

        {isLookingUp ? (
          <View style={scannerStyles.loadingOverlay}>
            <ActivityIndicator size="large" color="#ffffff" />
            <Text style={scannerStyles.loadingText}>Looking up product in Open Food Facts...</Text>
          </View>
        ) : null}
      </View>

      <View
        style={[
          scannerStyles.bottomPanel,
          { paddingBottom: Math.max(spacing.md, insets.bottom) },
        ]}
      >
        {scanStatus ? (
          <View style={scannerStyles.statusBanner}>
            <Text style={scannerStyles.statusText}>{scanStatus.message}</Text>
            <View style={scannerStyles.statusActions}>
              <Pressable
                style={scannerStyles.secondaryButton}
                onPress={() => setScanStatus(null)}
              >
                <Text style={scannerStyles.secondaryButtonText}>Scan Again</Text>
              </Pressable>
              <Pressable style={scannerStyles.secondaryButton} onPress={handleManualEntry}>
                <Text style={scannerStyles.secondaryButtonText}>Enter Manually</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={scannerStyles.manualRow}>
          <TextInput
            style={[commonStyles.input, scannerStyles.manualInput]}
            placeholder={
              isOffline ? 'Offline — enter item manually below' : 'Or enter barcode (e.g. 3017620422003)'
            }
            placeholderTextColor={colors.mutedText}
            keyboardType="number-pad"
            value={manualBarcode}
            onChangeText={setManualBarcode}
            editable={!isOffline && !isLookingUp}
          />
          <Pressable
            style={[
              scannerStyles.lookupButton,
              !canLookupManual && scannerStyles.lookupButtonDisabled,
            ]}
            disabled={!canLookupManual}
            onPress={() => void lookupBarcode(manualBarcode)}
          >
            <Text style={scannerStyles.lookupButtonText}>Look Up</Text>
          </Pressable>
        </View>

        <Pressable style={scannerStyles.manualEntryLink} onPress={handleManualEntry}>
          <Text style={scannerStyles.manualEntryLinkText}>
            Skip scan & add item manually
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
