import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, type BarcodeScanningResult, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { parseWifiQrPayload } from '@/lib/wifi-qr';
import { usePortalStore } from '@/stores/use-portal-store';

export default function WifiScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanLocked, setScanLocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const setLastScannedWifiQr = usePortalStore((state) => state.setLastScannedWifiQr);

  function resetScanner() {
    setScanLocked(false);
    setErrorMessage(null);
    setCameraError(null);
  }

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/wifi-status');
  }

  function handleBarcodeScanned(event: BarcodeScanningResult) {
    if (scanLocked) {
      return;
    }

    setScanLocked(true);

    const parsed = parseWifiQrPayload(event.data);

    if (!parsed) {
      setErrorMessage('This QR code does not contain WiFi credentials.');
      return;
    }

    if (!parsed.isTagumOfficial) {
      setErrorMessage(`Unsupported WiFi QR for "${parsed.ssid}". Use the official Tagum WiFi QR code.`);
      return;
    }

    setLastScannedWifiQr(parsed);
    router.replace('/wifi-status');
  }

  if (!permission) {
    return (
      <View style={styles.permissionScreen}>
        <StatusBar style="light" />
        <Text style={styles.permissionTitle}>Preparing camera</Text>
        <Text style={styles.permissionBody}>Loading camera permission state for WiFi QR scanning.</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionScreen}>
        <StatusBar style="light" />
        <View style={styles.permissionIcon}>
          <MaterialCommunityIcons color={colors.textInverse} name="camera-outline" size={28} />
        </View>
        <Text style={styles.permissionTitle}>Camera permission required</Text>
        <Text style={styles.permissionBody}>
          Allow camera access to scan the official Tagum WiFi QR code. If you already joined Tagum City WiFi from your device settings, you can go back and continue without QR.
        </Text>
        <View style={styles.permissionActions}>
          <AppButton label="Allow camera" onPress={() => void requestPermission()} />
          <AppButton label="Back to WiFi access" onPress={handleBack} variant="secondary" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <CameraView
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        facing="back"
        onBarcodeScanned={scanLocked ? undefined : handleBarcodeScanned}
        onMountError={(event) => {
          setScanLocked(true);
          setCameraError(event.message);
        }}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.overlay}>
        <View style={styles.topBar}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <MaterialCommunityIcons color={colors.textInverse} name="arrow-left" size={22} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.headerTitle}>Scan WiFi QR</Text>
            <Text style={styles.headerSubtitle}>Use the official Tagum WiFi QR code only.</Text>
          </View>
        </View>

        <View style={styles.frameWrap}>
          <View style={styles.frame} />
        </View>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Align the QR code inside the frame</Text>
          <Text style={styles.footerBody}>
            The app reads standard WiFi QR payloads, then continues to hotspot account setup and voucher purchase. If you already joined the hotspot from device settings, go back and continue without QR.
          </Text>

          {errorMessage || cameraError ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>Scan failed</Text>
              <Text style={styles.errorBody}>{cameraError ?? errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.footerActions}>
            {scanLocked ? (
              <AppButton label="Try again" onPress={resetScanner} variant="secondary" />
            ) : null}
            <AppButton label="Back to WiFi access" onPress={handleBack} variant={scanLocked ? 'ghost' : 'secondary'} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#03131A',
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 64,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(3, 19, 26, 0.34)',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    color: colors.textInverse,
    fontFamily: typography.displayBold,
    fontSize: 20,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.78)',
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  frameWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: 248,
    height: 248,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  footerCard: {
    backgroundColor: 'rgba(3, 19, 26, 0.82)',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  footerTitle: {
    color: colors.textInverse,
    fontFamily: typography.displayBold,
    fontSize: 15,
  },
  footerBody: {
    color: 'rgba(255,255,255,0.78)',
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  footerActions: {
    gap: spacing.sm,
  },
  errorCard: {
    backgroundColor: 'rgba(220, 40, 40, 0.18)',
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 4,
  },
  errorTitle: {
    color: colors.textInverse,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  errorBody: {
    color: 'rgba(255,255,255,0.86)',
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  permissionScreen: {
    flex: 1,
    backgroundColor: '#03131A',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  permissionIcon: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionTitle: {
    color: colors.textInverse,
    fontFamily: typography.displayBold,
    fontSize: 24,
  },
  permissionBody: {
    color: 'rgba(255,255,255,0.78)',
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
  },
  permissionActions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
