import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components/common/app-card';
import { FilterChip } from '@/components/common/filter-chip';
import { MobileRegistrationForm } from '@/components/forms/mobile-registration-form';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { formatPortalMobileLabel } from '@/lib/mobile';
import { hasOfficialWifiAccess } from '@/lib/wifi-qr';
import { getBarangays } from '@/services/barangay-service';
import { registerPortalUserByMobileNumber } from '@/services/portal-registration-service';
import { usePortalStore } from '@/stores/use-portal-store';
import type { UserRole } from '@/types/models';

const userTypes: { key: UserRole; label: string }[] = [
  { key: 'resident', label: 'Resident' },
  { key: 'visitor', label: 'Visitor' },
  { key: 'student', label: 'Student' },
  { key: 'employee', label: 'Employee' },
];

function MenuRow({
  icon,
  label,
  value,
  onPress,
  isLast = false,
}: {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
  isLast?: boolean;
}) {
  const row = (
    <View style={[styles.menuRow, !isLast && styles.menuRowBorder]}>
      <MaterialCommunityIcons color={colors.primary} name={icon as never} size={16} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Text numberOfLines={1} style={styles.menuValue}>
        {value}
      </Text>
      <MaterialCommunityIcons color={colors.textMuted} name="chevron-right" size={16} />
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.rowPressed]}>
        {row}
      </Pressable>
    );
  }

  return row;
}

function toRoleLabel(role: UserRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export default function ProfileScreen() {
  const profile = usePortalStore((state) => state.profile);
  const lastScannedWifiQr = usePortalStore((state) => state.lastScannedWifiQr);
  const updateProfile = usePortalStore((state) => state.updateProfile);
  const completePortalRegistration = usePortalStore((state) => state.completePortalRegistration);
  const clearActiveVoucher = usePortalStore((state) => state.clearActiveVoucher);
  const barangaysQuery = useResourceQuery(['barangays-profile-tab'], getBarangays);
  const preferredBarangay = barangaysQuery.data?.data.find((item) => item.id === profile.preferredBarangayId);
  const notificationsEnabled = Object.values(profile.notificationPreferences).some(Boolean);
  const [switchAccountVisible, setSwitchAccountVisible] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [switchAccountError, setSwitchAccountError] = useState<string | null>(null);
  const hasOfficialAccess = hasOfficialWifiAccess(lastScannedWifiQr);

  async function handleSwitchAccount(values: { mobileNumber: string }) {
    setSwitchingAccount(true);
    setSwitchAccountError(null);

    try {
      const previousMobileNumber = profile.mobileNumber;
      const registration = await registerPortalUserByMobileNumber({
        mobileNumber: values.mobileNumber,
        scannedWifiQr: lastScannedWifiQr,
      });

      completePortalRegistration(registration);
      clearActiveVoucher();
      setSwitchAccountVisible(false);

      if (previousMobileNumber && previousMobileNumber !== registration.mobileNumber) {
        Alert.alert(
          'Account switched',
          `Profile and voucher lookup now use ${registration.mobileNumber}. Open WiFi Access to refresh the voucher desk for this account.`
        );
      } else {
        Alert.alert('Account ready', `Hotspot account ${registration.mobileNumber} is active on this profile.`);
      }
    } catch (error) {
      setSwitchAccountError(error instanceof Error ? error.message : 'Account switching could not be completed.');
    } finally {
      setSwitchingAccount(false);
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Profile</Text>

      <AppCard
        gradientColors={['rgba(16, 144, 163, 0.08)', 'rgba(49, 170, 138, 0.05)']}
        style={styles.userCard}
      >
        <View style={styles.avatar}>
          <MaterialCommunityIcons color={colors.primary} name="account-outline" size={30} />
        </View>
        <Text style={styles.userName}>{profile.fullName}</Text>
        <Text style={styles.userMeta}>
          {toRoleLabel(profile.role)} | Tagum City
        </Text>
        <Text style={styles.userIdLabel}>Portal ID: {profile.portalUserId ?? formatPortalMobileLabel(profile.mobileNumber)}</Text>
      </AppCard>

      <View>
        <Text style={styles.sectionLabel}>I am a...</Text>
        <View style={styles.roleChips}>
          {userTypes.map((type) => (
            <FilterChip
              active={profile.role === type.key}
              key={type.key}
              label={type.label}
              onPress={() => updateProfile({ role: type.key })}
            />
          ))}
        </View>
      </View>

      <AppCard style={styles.menuCard}>
        <MenuRow
          icon="cellphone-key"
          label="Mobile ID"
          onPress={() => {
            setSwitchAccountError(null);
            setSwitchAccountVisible(true);
          }}
          value={formatPortalMobileLabel(profile.mobileNumber)}
        />
        <MenuRow
          icon="map-marker-outline"
          label="Preferred Barangay"
          onPress={
            preferredBarangay
              ? () => router.push({ pathname: '/barangays/[id]', params: { id: preferredBarangay.id } })
              : undefined
          }
          value={preferredBarangay?.name ?? 'Not set'}
        />
        <MenuRow
          icon="bell-outline"
          label="Notifications"
          value={notificationsEnabled ? 'Enabled' : 'Disabled'}
        />
        <MenuRow
          icon="bookmark-outline"
          label="Saved Services"
          value={`${profile.bookmarkedServiceIds.length} saved`}
        />
        <MenuRow icon="cog-outline" label="Settings" onPress={() => router.push('/settings')} value="" />
        <MenuRow icon="information-outline" isLast label="About This App" value="v1.0 MVP" />
      </AppCard>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Tagum City WiFi Portal | v1.0.0</Text>
        <Text style={styles.footerText}>2026 Tagum City Government</Text>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setSwitchAccountVisible(false)}
        statusBarTranslucent
        transparent
        visible={switchAccountVisible}
      >
        <View style={styles.modalOverlay}>
          <Pressable onPress={() => setSwitchAccountVisible(false)} style={StyleSheet.absoluteFillObject} />
          <View style={styles.modalCard}>
            <Pressable onPress={() => setSwitchAccountVisible(false)} style={styles.modalCloseButton}>
              <MaterialCommunityIcons color={colors.textMuted} name="close" size={18} />
            </Pressable>

            <View style={styles.modalHeader}>
              <View style={styles.modalBadge}>
                <MaterialCommunityIcons color={colors.primary} name="cellphone-key" size={18} />
              </View>
              <View style={styles.modalCopy}>
                <Text style={styles.modalTitle}>Switch hotspot account</Text>
                <Text style={styles.modalDescription}>
                  Enter a different mobile number to switch the backend hotspot account used by this profile.
                </Text>
              </View>
            </View>

            <View style={styles.modalHintCard}>
              <Text style={styles.modalHintTitle}>{hasOfficialAccess ? 'Hotspot confirmed' : 'Hotspot confirmation required'}</Text>
              <Text style={styles.modalHintText}>
                {hasOfficialAccess
                  ? 'This device already has an official hotspot access record, so you can switch accounts here.'
                  : 'Open WiFi Access first and confirm the official Tagum City WiFi hotspot before switching accounts.'}
              </Text>
            </View>

            <MobileRegistrationForm
              initialValue={profile.mobileNumber}
              loading={switchingAccount}
              showHeader={false}
              submitLabel="Switch account"
              onSubmit={handleSwitchAccount}
            />

            {switchAccountError ? <Text style={styles.errorText}>{switchAccountError}</Text> : null}

            {!hasOfficialAccess ? (
              <Pressable
                onPress={() => {
                  setSwitchAccountVisible(false);
                  router.push('/wifi-status');
                }}
                style={({ pressed }) => [styles.linkButton, pressed && styles.rowPressed]}
              >
                <Text style={styles.linkButtonText}>Open WiFi Access</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 22,
  },
  userCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderColor: 'rgba(16, 144, 163, 0.12)',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  userName: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 18,
  },
  userMeta: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    marginTop: 4,
  },
  userIdLabel: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    marginTop: 6,
  },
  sectionLabel: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    marginBottom: spacing.sm,
  },
  roleChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  menuCard: {
    gap: 0,
    paddingVertical: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
    paddingHorizontal: 2,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuLabel: {
    flex: 1,
    color: colors.text,
    fontFamily: typography.body,
    fontSize: 14,
  },
  menuValue: {
    maxWidth: 110,
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    textAlign: 'right',
  },
  rowPressed: {
    opacity: 0.96,
  },
  footer: {
    alignItems: 'center',
    gap: 2,
    paddingTop: spacing.xs,
  },
  footerText: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 17, 25, 0.48)',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  modalCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
    position: 'relative',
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
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingRight: spacing.xl,
  },
  modalBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  modalCopy: {
    flex: 1,
    gap: 4,
  },
  modalTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 18,
  },
  modalDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  modalHintCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundStrong,
    padding: spacing.md,
    gap: 4,
  },
  modalHintTitle: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  modalHintText: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 17,
  },
  errorText: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
  linkButton: {
    alignSelf: 'flex-start',
  },
  linkButtonText: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
});
