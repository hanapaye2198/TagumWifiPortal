import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/common/app-button';
import { CollapsibleCard } from '@/components/common/collapsible-card';
import { FilterChip } from '@/components/common/filter-chip';
import { ScreenHeader } from '@/components/common/screen-header';
import { WiFiStatusCard } from '@/components/common/wifi-status-card';
import { LastUpdatedText } from '@/components/feedback/last-updated';
import { MobileRegistrationForm } from '@/components/forms/mobile-registration-form';
import { Screen } from '@/components/layout/screen';
import { AccessProgressCard } from '@/components/wifi/access-progress-card';
import { VoucherDeskModal } from '@/components/wifi/voucher-desk-modal';
import { VoucherPlansCard } from '@/components/wifi/voucher-plans-card';
import { appBrand } from '@/constants/branding';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { formatOptionalDateTime } from '@/lib/date';
import {
  createDirectTagumWifiAccessPayload,
  createSimulatedTagumWifiQrPayload,
  hasOfficialWifiAccess,
} from '@/lib/wifi-qr';
import { getNetworkStatus } from '@/services/network-service';
import { registerPortalUserByMobileNumber } from '@/services/portal-registration-service';
import {
  getAssignedVouchersByMobileNumber,
  getVoucherPlans,
  purchaseWifiVoucher,
  redeemWifiVoucherCode,
} from '@/services/voucher-service';
import { usePortalStore } from '@/stores/use-portal-store';
import type { VoucherPaymentMethod, VoucherPurchase } from '@/types/models';

const steps = [
  'Scan the official WiFi QR code or join Tagum City WiFi directly from your device settings.',
  'Create your hotspot account using your mobile number.',
  'Choose a voucher plan and pay online.',
  'Use the issued voucher code on the hotspot login page.',
];

const previewOptions = [
  { label: 'Auto detect', value: 'auto' as const },
  { label: 'Demo connected', value: 'demo-connected' as const },
  { label: 'Demo offline', value: 'demo-disconnected' as const },
];

const paymentOptions: { label: string; value: VoucherPaymentMethod }[] = [
  { label: 'GCash', value: 'gcash' },
  { label: 'Maya', value: 'maya' },
  { label: 'Coins', value: 'coins' },
];

const paymentMethodLabels: Record<VoucherPaymentMethod, string> = {
  gcash: 'GCash',
  maya: 'Maya',
  coins: 'Coins',
};

export default function WifiStatusScreen() {
  const insets = useSafeAreaInsets();
  const mode = usePortalStore((state) => state.networkPreviewMode);
  const setMode = usePortalStore((state) => state.setNetworkPreviewMode);
  const profile = usePortalStore((state) => state.profile);
  const lastScannedWifiQr = usePortalStore((state) => state.lastScannedWifiQr);
  const setLastScannedWifiQr = usePortalStore((state) => state.setLastScannedWifiQr);
  const completePortalRegistration = usePortalStore((state) => state.completePortalRegistration);
  const activateVoucher = usePortalStore((state) => state.activateVoucher);
  const clearActiveVoucher = usePortalStore((state) => state.clearActiveVoucher);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [submittingRegistration, setSubmittingRegistration] = useState(false);
  const [registrationModalVisible, setRegistrationModalVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<VoucherPaymentMethod>('gcash');
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [submittingVoucher, setSubmittingVoucher] = useState(false);
  const [redeemingVoucher, setRedeemingVoucher] = useState(false);
  const [voucherDeskVisible, setVoucherDeskVisible] = useState(false);
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [voucherDropdownVisible, setVoucherDropdownVisible] = useState(false);
  const [assignedVouchers, setAssignedVouchers] = useState<VoucherPurchase[]>([]);
  const [loadingAssignedVouchers, setLoadingAssignedVouchers] = useState(false);
  const [progressExpanded, setProgressExpanded] = useState(true);
  const [plansExpanded, setPlansExpanded] = useState(true);
  const [detectionExpanded, setDetectionExpanded] = useState(false);
  const [guideExpanded, setGuideExpanded] = useState(false);
  const [troubleshootingExpanded, setTroubleshootingExpanded] = useState(false);
  const networkQuery = useQuery({
    queryKey: ['network-status', mode],
    queryFn: () => getNetworkStatus(mode),
  });
  const voucherPlansQuery = useQuery({
    queryKey: ['voucher-plans'],
    queryFn: () => getVoucherPlans(false),
  });

  const status = networkQuery.data?.data;
  const hasOfficialAccess = hasOfficialWifiAccess(lastScannedWifiQr);
  const canUseDirectAccess = status?.networkType === 'wifi' || status?.supportState === 'supported';
  const hasPortalRegistration = Boolean(profile.mobileNumber && profile.portalUserId);
  const activeVoucher = profile.activeVoucher;
  const plans = voucherPlansQuery.data?.data ?? [];
  const selectedPlan = plans.find((item) => item.id === selectedPlanId) ?? null;
  const selectedVoucher =
    assignedVouchers.find((item) => item.voucherCode === voucherCodeInput.trim().toUpperCase()) ?? activeVoucher;
  const currentModeLabel = previewOptions.find((option) => option.value === mode)?.label ?? 'Auto detect';
  const minimumPlanPrice = plans.length > 0 ? Math.min(...plans.map((plan) => plan.pricePhp)) : 15;

  useEffect(() => {
    if (hasOfficialAccess && !hasPortalRegistration) {
      setRegistrationModalVisible(true);
    }
  }, [hasOfficialAccess, hasPortalRegistration, lastScannedWifiQr?.scannedAt]);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!selectedPlanId && plans.length > 0) {
      setSelectedPlanId(plans[0].id);
    }
  }, [plans, selectedPlanId]);

  useEffect(() => {
    if (activeVoucher) {
      setProgressExpanded(false);
      setPlansExpanded(false);
    }
  }, [activeVoucher?.id]);

  useEffect(() => {
    if (!hasPortalRegistration || !profile.mobileNumber) {
      return;
    }

    let cancelled = false;

    async function syncAssignedVoucher() {
      try {
        const vouchers = await getAssignedVouchersByMobileNumber(profile.mobileNumber);
        if (!cancelled) {
          applyBackendVoucherState(vouchers);
        }
      } catch {
        // Keep current UI state intact if voucher sync is unavailable.
      }
    }

    void syncAssignedVoucher();

    return () => {
      cancelled = true;
    };
  }, [hasPortalRegistration, profile.mobileNumber]);

  async function refreshAll() {
    await Promise.all([networkQuery.refetch(), voucherPlansQuery.refetch(), syncAssignedVouchers({ preserveInput: true })]);
  }

  function applyBackendVoucherState(
    vouchers: VoucherPurchase[],
    options?: {
      preserveInput?: boolean;
      preferredCode?: string | null;
    }
  ) {
    setAssignedVouchers(vouchers);

    const normalizedPreferredCode = options?.preferredCode?.trim().toUpperCase() ?? null;
    const normalizedInputCode = voucherCodeInput.trim().toUpperCase();
    const nextVoucher =
      (normalizedPreferredCode ? vouchers.find((item) => item.voucherCode === normalizedPreferredCode) : null) ??
      (normalizedInputCode ? vouchers.find((item) => item.voucherCode === normalizedInputCode) : null) ??
      (activeVoucher ? vouchers.find((item) => item.voucherCode === activeVoucher.voucherCode) : null) ??
      vouchers[0] ??
      null;

    if (!profile.mobileNumber) {
      return;
    }

    if (nextVoucher) {
      if (activeVoucher?.voucherCode !== nextVoucher.voucherCode) {
        activateVoucher(nextVoucher);
      }

      const hasMatchingInput = vouchers.some((item) => item.voucherCode === normalizedInputCode);
      if (!options?.preserveInput || !normalizedInputCode || !hasMatchingInput) {
        setVoucherCodeInput(nextVoucher.voucherCode);
      }

      return;
    }

    if (activeVoucher) {
      clearActiveVoucher();
    }

    if (!options?.preserveInput) {
      setVoucherCodeInput('');
    }
  }

  async function syncAssignedVouchers(options?: { preserveInput?: boolean; preferredCode?: string | null }) {
    if (!profile.mobileNumber) {
      setAssignedVouchers([]);
      if (!options?.preserveInput) {
        setVoucherCodeInput('');
      }
      if (activeVoucher) {
        clearActiveVoucher();
      }
      return [];
    }

    setLoadingAssignedVouchers(true);

    try {
      const vouchers = await getAssignedVouchersByMobileNumber(profile.mobileNumber);
      applyBackendVoucherState(vouchers, options);
      return vouchers;
    } finally {
      setLoadingAssignedVouchers(false);
    }
  }

  function openVoucherDesk() {
    if (!hasPortalRegistration) {
      openRegistrationModal();
      return;
    }

    setVoucherError(null);
    setVoucherDropdownVisible(false);
    setVoucherDeskVisible(true);
    void syncAssignedVouchers({ preserveInput: false });
  }

  function handleVoucherCodeChange(value: string) {
    setVoucherCodeInput(value.toUpperCase());
    if (voucherDropdownVisible) {
      setVoucherDropdownVisible(false);
    }
  }

  function handleSelectVoucher(voucher: VoucherPurchase) {
    setVoucherCodeInput(voucher.voucherCode);
    setVoucherDropdownVisible(false);
    activateVoucher(voucher);
  }

  function handleClearVoucherSelection() {
    setVoucherCodeInput('');
    setVoucherDropdownVisible(false);
    clearActiveVoucher();
  }

  function openRegistrationModal() {
    setRegistrationError(null);
    setRegistrationModalVisible(true);
  }

  async function handleRegistration(values: { mobileNumber: string }) {
    setSubmittingRegistration(true);
    setRegistrationError(null);

    try {
      const previousMobileNumber = profile.mobileNumber;
      const registration = await registerPortalUserByMobileNumber({
        mobileNumber: values.mobileNumber,
        scannedWifiQr: lastScannedWifiQr,
      });

      completePortalRegistration(registration);
      clearActiveVoucher();
      setAssignedVouchers([]);
      setVoucherCodeInput('');
      setVoucherDropdownVisible(false);
      setRegistrationModalVisible(false);
      setVoucherError(null);
      setVoucherDeskVisible(true);

      if (previousMobileNumber && previousMobileNumber !== registration.mobileNumber) {
        Alert.alert(
          'Account switched',
          `Voucher lookup is now using ${registration.mobileNumber}. The voucher list will refresh for this account.`
        );
      }
    } catch (error) {
      setRegistrationError(error instanceof Error ? error.message : 'Account setup could not be completed.');
    } finally {
      setSubmittingRegistration(false);
    }
  }

  function handleSimulatedScan() {
    setLastScannedWifiQr(createSimulatedTagumWifiQrPayload());
    setRegistrationError(null);
    setVoucherError(null);
    setRegistrationModalVisible(true);
  }

  function handleDirectHotspotAccess() {
    if (!canUseDirectAccess) {
      Alert.alert(
        'Join Tagum City WiFi first',
        'Open your device WiFi settings, join the official Tagum City WiFi hotspot, then continue without QR.'
      );
      return;
    }

    Alert.alert(
      'Continue without QR?',
      'Use this if you already joined the official Tagum City WiFi hotspot from your device WiFi settings.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Continue',
          onPress: () => {
            setLastScannedWifiQr(createDirectTagumWifiAccessPayload(status?.detectedSsid ?? 'Tagum City WiFi'));
            setRegistrationError(null);
            setVoucherError(null);

            if (!hasPortalRegistration) {
              setRegistrationModalVisible(true);
            }
          },
        },
      ]
    );
  }

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/');
  }

  async function handleVoucherPurchase() {
    if (!selectedPlan) {
      setVoucherError('Choose a voucher plan before paying online.');
      return;
    }

    setSubmittingVoucher(true);
    setVoucherError(null);

    try {
      const voucher = await purchaseWifiVoucher({
        mobileNumber: profile.mobileNumber,
        planId: selectedPlan.id,
        paymentMethod,
        scannedWifiQr: lastScannedWifiQr,
        currentVoucherCode: activeVoucher?.voucherCode ?? null,
      });

      const vouchers = await syncAssignedVouchers({ preserveInput: false, preferredCode: voucher.voucherCode });
      if (!vouchers.length) {
        activateVoucher(voucher);
        setVoucherCodeInput(voucher.voucherCode);
      }
      Alert.alert(
        voucher.status === 'ready' ? 'Voucher ready' : 'Voucher active',
        voucher.status === 'ready'
          ? `Your ${voucher.planName} code is ${voucher.voucherCode}. Session time starts when you connect.`
          : `Your ${voucher.planName} code is ${voucher.voucherCode}. Active until ${formatOptionalDateTime(voucher.expiresAt)}.`
      );
    } catch (error) {
      setVoucherError(error instanceof Error ? error.message : 'Voucher purchase could not be completed.');
    } finally {
      setSubmittingVoucher(false);
    }
  }

  async function handleVoucherRedeem() {
    const code = voucherCodeInput.trim().toUpperCase();
    if (!code) {
      setVoucherError('Enter a voucher code before starting the session.');
      return;
    }

    setRedeemingVoucher(true);
    setVoucherError(null);

    try {
      const session = await redeemWifiVoucherCode(code);
      await syncAssignedVouchers({ preserveInput: false, preferredCode: code });
      Alert.alert(
        'Voucher session started',
        `Voucher ${code} is active until ${formatOptionalDateTime(session.expiresAt)}.`
      );
    } catch (error) {
      setVoucherError(error instanceof Error ? error.message : 'Voucher redemption could not be completed.');
    } finally {
      setRedeemingVoucher(false);
    }
  }

  const primaryAction = !hasOfficialAccess
    ? canUseDirectAccess
      ? {
          hint: 'Step 1 of 3',
          description: 'Already on Tagum City WiFi? Continue without QR or scan the official code if you have it.',
          label: 'Continue without QR',
          icon: 'wifi-check',
          onPress: handleDirectHotspotAccess,
          disabled: false,
          loading: false,
        }
      : {
          hint: 'Step 1 of 3',
          description: 'Scan the official hotspot QR code to begin, or join Tagum City WiFi directly from device settings.',
          label: 'Scan WiFi QR',
          icon: 'qrcode-scan',
          onPress: handleSimulatedScan,
          disabled: false,
          loading: false,
        }
    : !hasPortalRegistration
      ? {
          hint: 'Step 2 of 3',
          description: 'Save your mobile number before buying a voucher plan.',
          label: 'Create hotspot account',
          icon: 'cellphone-check',
          onPress: openRegistrationModal,
          disabled: false,
          loading: false,
        }
      : !selectedPlan
        ? {
            hint: 'Step 3 of 3',
            description: 'Loading voucher plans for the voucher desk.',
            label: 'Open voucher desk',
            icon: 'ticket-confirmation-outline',
            onPress: openVoucherDesk,
            disabled: false,
            loading: false,
          }
        : {
            hint: activeVoucher ? 'Voucher desk' : 'Step 3 of 3',
            description: activeVoucher
              ? activeVoucher.status === 'ready'
                ? `${activeVoucher.planName} is ready. Open the voucher desk to use or buy more vouchers.`
                : `${activeVoucher.planName} is active until ${formatOptionalDateTime(activeVoucher.expiresAt)}.`
              : `Selected plan: ${selectedPlan.name}. Minimum voucher price is PHP ${minimumPlanPrice}.`,
            label: activeVoucher ? 'Open voucher desk' : 'Open voucher desk',
            icon: 'ticket-confirmation-outline',
            onPress: openVoucherDesk,
            disabled: false,
            loading: false,
          };

  const secondaryAction =
    !hasOfficialAccess && canUseDirectAccess
      ? {
          label: 'Scan WiFi QR instead',
          icon: 'qrcode-scan',
          onPress: handleSimulatedScan,
        }
      : null;

  return (
    <View style={styles.page}>
      <Screen
        contentContainerStyle={styles.screenContent}
        refreshControl={<RefreshControl onRefresh={refreshAll} refreshing={networkQuery.isRefetching || voucherPlansQuery.isRefetching} />}
      >
        <ScreenHeader
          onBack={handleBack}
          subtitle="Scan the official QR code or continue after joining the hotspot directly, then buy a voucher code."
          title="WiFi Access"
        />

        <WiFiStatusCard status={status} />

        <AccessProgressCard
          activeVoucher={activeVoucher}
          canUseDirectAccess={canUseDirectAccess}
          expanded={progressExpanded}
          hasPortalRegistration={hasPortalRegistration}
          lastScannedWifiQr={lastScannedWifiQr}
          mobileNumber={profile.mobileNumber}
          onClearVoucher={handleClearVoucherSelection}
          onDirectConnect={handleDirectHotspotAccess}
          onOpenRegistration={openRegistrationModal}
          onOpenVoucherDesk={openVoucherDesk}
          onScan={handleSimulatedScan}
          onToggle={() => setProgressExpanded((value) => !value)}
          paymentMethodLabels={paymentMethodLabels}
          portalRegisteredAt={profile.portalRegisteredAt}
          portalUserId={profile.portalUserId}
          selectedPlanName={selectedPlan?.name ?? null}
        />

        <VoucherPlansCard
          expanded={plansExpanded}
          hasOfficialAccess={hasOfficialAccess}
          hasPortalRegistration={hasPortalRegistration}
          loading={voucherPlansQuery.isLoading}
          onSelectPaymentMethod={setPaymentMethod}
          onSelectPlan={setSelectedPlanId}
          onToggle={() => setPlansExpanded((value) => !value)}
          paymentMethod={paymentMethod}
          paymentMethodLabels={paymentMethodLabels}
          paymentOptions={paymentOptions}
          plans={plans}
          selectedPlanId={selectedPlanId}
          voucherError={voucherError}
        />

        <CollapsibleCard
          expanded={detectionExpanded}
          icon="access-point"
          onToggle={() => setDetectionExpanded((value) => !value)}
          subtitle={`Current mode: ${currentModeLabel}`}
          summary={<Text style={styles.caption}>{status?.note ?? 'Network detection details appear here.'}</Text>}
          title="Detection mode"
        >
          <View style={styles.choiceWrap}>
            {previewOptions.map((option) => (
              <FilterChip
                active={mode === option.value}
                key={option.value}
                label={option.label}
                onPress={() => setMode(option.value)}
              />
            ))}
          </View>
          <LastUpdatedText lastUpdated={networkQuery.data?.lastUpdated} source={networkQuery.data?.source} />
        </CollapsibleCard>

        <CollapsibleCard
          expanded={guideExpanded}
          icon="map-marker-path"
          onToggle={() => setGuideExpanded((value) => !value)}
          subtitle="4 quick steps from QR scan to voucher login."
          summary={<Text style={styles.caption}>Collapsed to keep the main checkout flow short.</Text>}
          title="How to Connect"
        >
          <View style={styles.stack}>
            {steps.map((step, index) => (
              <View key={step} style={styles.row}>
                <View style={styles.stepBubble}>
                  <Text style={styles.stepBubbleText}>{index + 1}</Text>
                </View>
                <Text style={styles.body}>{step}</Text>
              </View>
            ))}
          </View>
        </CollapsibleCard>

        <CollapsibleCard
          expanded={troubleshootingExpanded}
          icon="lifebuoy"
          onToggle={() => setTroubleshootingExpanded((value) => !value)}
          subtitle="3 quick checks for voucher or hotspot issues."
          summary={<Text style={styles.caption}>Open only when the hotspot or voucher code does not behave as expected.</Text>}
          title="Troubleshooting"
        >
          <View style={styles.stack}>
            {[
              'If you do not have the official QR, join Tagum City WiFi from the device WiFi menu and use Continue without QR.',
              'If the QR scan succeeds but your phone stays offline, join Tagum City WiFi from the device WiFi menu.',
              'If payment succeeds but access does not start, open the captive portal page and enter the active voucher code again.',
              'If the hotspot is still unavailable, backend voucher validation may still be pending.',
            ].map((item) => (
              <Text key={item} style={styles.body}>
                <Text style={styles.bodyStrong}>- </Text>
                {item}
              </Text>
            ))}
          </View>
        </CollapsibleCard>
      </Screen>

      <View style={[styles.stickyBar, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Text style={styles.stickyHint}>{primaryAction.hint}</Text>
        <Text style={styles.stickyDescription}>{primaryAction.description}</Text>
        <AppButton
          disabled={primaryAction.disabled}
          icon={primaryAction.icon}
          label={primaryAction.label}
          loading={primaryAction.loading}
          onPress={primaryAction.onPress}
        />
        {secondaryAction ? (
          <AppButton
            icon={secondaryAction.icon}
            label={secondaryAction.label}
            onPress={secondaryAction.onPress}
            variant="secondary"
          />
        ) : null}
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setRegistrationModalVisible(false)}
        statusBarTranslucent
        transparent
        visible={registrationModalVisible}
      >
        <View style={[styles.modalOverlay, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}>
          <Pressable onPress={() => setRegistrationModalVisible(false)} style={StyleSheet.absoluteFillObject} />
          <View
            style={[
              styles.modalCard,
              {
                transform: [{ translateY: keyboardHeight > 0 ? -Math.min(keyboardHeight * 0.28, 132) : 0 }],
              },
            ]}
          >
            <Pressable onPress={() => setRegistrationModalVisible(false)} style={styles.modalCloseButton}>
              <MaterialCommunityIcons color={colors.textMuted} name="close" size={18} />
            </Pressable>
            <View style={styles.modalHeaderBrand}>
              <View style={styles.modalLogoHeaderWrap}>
                <Image source={appBrand.logoImage} style={styles.modalLogoHeader} />
              </View>
              <Text style={styles.modalBrandTitle}>City of Palms</Text>
              <Text style={styles.modalBrandSubtitle}>{hasPortalRegistration ? 'Switch hotspot account' : 'Hotspot account setup'}</Text>
            </View>
            <View style={styles.modalHeader}>
              <View style={styles.modalBadge}>
                <MaterialCommunityIcons color={colors.primary} name="cellphone-check" size={18} />
              </View>
              <Text style={styles.modalHeaderText}>
                {hasPortalRegistration
                  ? 'Enter a different mobile number to switch hotspot accounts and reload the backend voucher list.'
                  : 'Enter your mobile number for receipts, voucher purchase, and hotspot login.'}
              </Text>
            </View>
            <View style={styles.modalDivider} />
            <View style={styles.modalContent}>
              <MobileRegistrationForm
                initialValue={profile.mobileNumber}
                loading={submittingRegistration}
                showHeader={false}
                submitLabel={hasPortalRegistration ? 'Switch account' : 'Save mobile number'}
                onSubmit={handleRegistration}
              />
              {registrationError ? <Text style={styles.errorText}>{registrationError}</Text> : null}
            </View>
          </View>
        </View>
      </Modal>

      <VoucherDeskModal
        dropdownVisible={voucherDropdownVisible}
        error={voucherError}
        loadingPlans={voucherPlansQuery.isLoading}
        onChangeVoucherCode={handleVoucherCodeChange}
        onClose={() => {
          setVoucherDeskVisible(false);
          setVoucherDropdownVisible(false);
        }}
        onPurchase={() => {
          void handleVoucherPurchase();
        }}
        onRedeem={() => {
          void handleVoucherRedeem();
        }}
        onRefreshVouchers={() => {
          void syncAssignedVouchers({ preserveInput: true });
        }}
        onSelectPaymentMethod={setPaymentMethod}
        onSelectPlan={setSelectedPlanId}
        onSelectVoucher={handleSelectVoucher}
        onToggleDropdown={() => setVoucherDropdownVisible((value) => !value)}
        paymentMethod={paymentMethod}
        paymentOptions={paymentOptions}
        plans={plans}
        purchasing={submittingVoucher}
        redeeming={redeemingVoucher}
        selectedPlanId={selectedPlanId}
        selectedVoucher={selectedVoucher}
        voucherCode={voucherCodeInput}
        vouchers={assignedVouchers}
        vouchersLoading={loadingAssignedVouchers}
        visible={voucherDeskVisible}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenContent: {
    gap: spacing.md,
  },
  stickyBar: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  stickyHint: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  stickyDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  choiceWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  actionStack: {
    gap: spacing.sm,
  },
  stack: {
    gap: spacing.sm,
  },
  planStack: {
    gap: spacing.sm,
  },
  infoStack: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  rowIcon: {
    marginTop: 2,
  },
  stepBubble: {
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepBubbleText: {
    color: colors.textInverse,
    fontFamily: typography.bodyBold,
    fontSize: 10,
  },
  body: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 19,
  },
  caption: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 17,
  },
  bodyStrong: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
  },
  fieldLabel: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  scannedCard: {
    gap: spacing.md,
  },
  registrationCard: {
    gap: spacing.md,
    borderColor: '#CDEBDC',
    backgroundColor: '#F3FBF7',
  },
  voucherCard: {
    gap: spacing.md,
    borderColor: '#F6DCA2',
    backgroundColor: '#FFF9EB',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  infoLabel: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
  },
  infoValue: {
    flex: 1,
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    textAlign: 'right',
  },
  scanStatusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  scanStatusPillSuccess: {
    backgroundColor: colors.successSoft,
  },
  scanStatusPillWarning: {
    backgroundColor: colors.warningSoft,
  },
  scanStatusText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
  },
  scanStatusTextSuccess: {
    color: colors.success,
  },
  scanStatusTextWarning: {
    color: colors.warning,
  },
  planCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    gap: spacing.sm,
  },
  planCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  planHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  planCopy: {
    flex: 1,
    gap: 4,
  },
  planName: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 15,
  },
  planDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  planPriceWrap: {
    alignItems: 'flex-end',
  },
  planCurrency: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  planPrice: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 24,
    lineHeight: 28,
  },
  planMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  planMetaPill: {
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  planMetaText: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
  },
  planFeatureStack: {
    gap: 4,
  },
  planFeatureText: {
    color: colors.text,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  errorText: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 17, 25, 0.48)',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    maxHeight: '76%',
    backgroundColor: colors.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalHeaderBrand: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  modalLogoHeaderWrap: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalLogoHeader: {
    width: 66,
    height: 66,
  },
  modalBrandTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 22,
  },
  modalBrandSubtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  modalBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  modalHeaderText: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  modalCloseButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    zIndex: 2,
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
  },
  modalDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  modalContent: {
    gap: spacing.sm,
  },
});
