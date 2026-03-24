import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { CollapsibleCard } from '@/components/common/collapsible-card';
import { colors, spacing, typography } from '@/constants/tokens';
import { formatDateTime, formatOptionalDateTime } from '@/lib/date';
import { formatPortalMobileLabel } from '@/lib/mobile';
import type { VoucherPaymentMethod, VoucherPurchase, WifiQrPayload } from '@/types/models';

interface AccessProgressCardProps {
  expanded: boolean;
  onToggle: () => void;
  lastScannedWifiQr: WifiQrPayload | null;
  hasPortalRegistration: boolean;
  mobileNumber: string | null;
  portalUserId: string | null;
  portalRegisteredAt: string | null;
  activeVoucher: VoucherPurchase | null;
  selectedPlanName: string | null;
  paymentMethodLabels: Record<VoucherPaymentMethod, string>;
  onScan: () => void;
  onDirectConnect: () => void;
  onOpenRegistration: () => void;
  onOpenVoucherDesk: () => void;
  onClearVoucher: () => void;
  canUseDirectAccess: boolean;
}

export function AccessProgressCard({
  expanded,
  onToggle,
  lastScannedWifiQr,
  hasPortalRegistration,
  mobileNumber,
  portalUserId,
  portalRegisteredAt,
  activeVoucher,
  selectedPlanName,
  paymentMethodLabels,
  onScan,
  onDirectConnect,
  onOpenRegistration,
  onOpenVoucherDesk,
  onClearVoucher,
  canUseDirectAccess,
}: AccessProgressCardProps) {
  const hasOfficialAccess = Boolean(lastScannedWifiQr?.isTagumOfficial);
  const accessMethod = lastScannedWifiQr?.accessMethod === 'direct' ? 'direct' : 'qr';
  const completedSteps = [hasOfficialAccess, hasPortalRegistration, Boolean(activeVoucher)].filter(Boolean).length;
  const accessSummaryValue = hasOfficialAccess
    ? accessMethod === 'direct'
      ? lastScannedWifiQr?.ssid ?? 'Official hotspot joined directly'
      : lastScannedWifiQr?.ssid ?? 'Official QR ready'
    : 'Scan the official hotspot QR or join the hotspot directly';
  const accessSectionTitle = accessMethod === 'direct' ? 'Direct hotspot access' : 'Scanned WiFi QR';
  const accessEmptyText = canUseDirectAccess
    ? 'You can scan the official QR code or continue because the device is already on WiFi.'
    : 'No official hotspot QR or direct hotspot access is stored yet.';

  return (
    <CollapsibleCard
      expanded={expanded}
      icon="progress-check"
      onToggle={onToggle}
      subtitle={activeVoucher ? 'Voucher ready for hotspot login.' : `${completedSteps} of 3 setup steps complete.`}
      summary={
        <View style={styles.summaryStack}>
          <ProgressStatusRow
            complete={hasOfficialAccess}
            label="Hotspot access"
            value={accessSummaryValue}
          />
          <ProgressStatusRow
            complete={hasPortalRegistration}
            label="Account ready"
            value={hasPortalRegistration ? formatPortalMobileLabel(mobileNumber) : 'Save your mobile number'}
          />
          <ProgressStatusRow
            complete={Boolean(activeVoucher)}
            label="Voucher active"
            value={
              activeVoucher
                ? `${activeVoucher.planName} - ${activeVoucher.voucherCode}`
                : selectedPlanName
                  ? `Selected plan: ${selectedPlanName}`
                  : 'Choose a voucher plan'
            }
          />
        </View>
      }
      title="Access progress"
    >
      <DetailSection title={accessSectionTitle}>
        {hasOfficialAccess && lastScannedWifiQr ? (
          <View style={styles.infoStack}>
            <InfoRow label="Method" value={accessMethod === 'direct' ? 'Joined directly from WiFi settings' : 'Scanned official QR code'} />
            <InfoRow label="SSID" value={lastScannedWifiQr.ssid} />
            {accessMethod === 'qr' ? <InfoRow label="Security" value={lastScannedWifiQr.security} /> : null}
            <InfoRow label={accessMethod === 'direct' ? 'Confirmed' : 'Scanned'} value={formatDateTime(lastScannedWifiQr.scannedAt)} />
          </View>
        ) : (
          <Text style={styles.caption}>{accessEmptyText}</Text>
        )}
      </DetailSection>

      <View style={styles.divider} />

      <DetailSection title="Hotspot account">
        {hasPortalRegistration ? (
          <View style={styles.infoStack}>
            <InfoRow label="Mobile number" value={formatPortalMobileLabel(mobileNumber)} />
            <InfoRow label="Account ID" value={portalUserId ?? 'Pending'} />
            <InfoRow
              label="Created"
              value={portalRegisteredAt ? formatDateTime(portalRegisteredAt) : 'Pending'}
            />
          </View>
        ) : (
          <Text style={styles.caption}>
            Your mobile number will be used for hotspot login, receipts, and voucher lookup.
          </Text>
        )}
      </DetailSection>

      <View style={styles.divider} />

      <DetailSection title="Active voucher">
        {activeVoucher ? (
          <View style={styles.infoStack}>
            <InfoRow label="Plan" value={activeVoucher.planName} />
            <InfoRow label="Voucher code" value={activeVoucher.voucherCode} />
            <InfoRow label="Amount" value={`PHP ${activeVoucher.amountPhp}`} />
            <InfoRow label="Paid via" value={paymentMethodLabels[activeVoucher.paymentMethod]} />
            <InfoRow label="Status" value={activeVoucher.status === 'ready' ? 'Ready to use' : activeVoucher.status} />
            <InfoRow label="Session window" value={formatOptionalDateTime(activeVoucher.expiresAt)} />
          </View>
        ) : (
          <Text style={styles.caption}>Buy a voucher plan below to generate a hotspot code.</Text>
        )}
      </DetailSection>

      <View style={styles.actionStack}>
        <AppButton
          label={accessMethod === 'direct' ? 'Scan WiFi QR instead' : hasOfficialAccess ? 'Scan again' : 'Scan WiFi QR'}
          onPress={onScan}
          variant="secondary"
        />
        {canUseDirectAccess ? (
          <AppButton
            label={accessMethod === 'direct' ? 'Refresh direct hotspot access' : 'Continue without QR'}
            onPress={onDirectConnect}
            variant="secondary"
          />
        ) : null}
        <AppButton
          label={hasPortalRegistration ? 'Switch hotspot account' : 'Create hotspot account'}
          onPress={onOpenRegistration}
          variant="secondary"
        />
        {hasPortalRegistration ? (
          <AppButton label="Open voucher desk" onPress={onOpenVoucherDesk} variant="secondary" />
        ) : null}
        {activeVoucher ? (
          <AppButton label="Clear stored voucher" onPress={onClearVoucher} variant="ghost" />
        ) : null}
      </View>
    </CollapsibleCard>
  );
}

function ProgressStatusRow({
  complete,
  label,
  value,
}: {
  complete: boolean;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.progressRow}>
      <View style={[styles.progressIconWrap, complete ? styles.progressIconWrapComplete : undefined]}>
        <MaterialCommunityIcons
          color={complete ? colors.success : colors.textMuted}
          name={complete ? 'check-circle-outline' : 'circle-outline'}
          size={16}
        />
      </View>
      <View style={styles.progressCopy}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={styles.progressValue}>{value}</Text>
      </View>
    </View>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.detailSection}>
      <Text style={styles.detailTitle}>{title}</Text>
      {children}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryStack: {
    gap: spacing.sm,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
  },
  progressIconWrapComplete: {
    backgroundColor: colors.successSoft,
  },
  progressCopy: {
    flex: 1,
    gap: 2,
  },
  progressLabel: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  progressValue: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 16,
  },
  detailSection: {
    gap: spacing.sm,
  },
  detailTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  infoStack: {
    gap: spacing.sm,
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
  caption: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 17,
  },
  actionStack: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
