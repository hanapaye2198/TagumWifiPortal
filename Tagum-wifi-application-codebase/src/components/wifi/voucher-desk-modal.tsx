import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { FilterChip } from '@/components/common/filter-chip';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { formatDateTime, formatOptionalDateTime } from '@/lib/date';
import type { VoucherPaymentMethod, VoucherPurchase, WifiVoucherPlan } from '@/types/models';

interface VoucherDeskModalProps {
  visible: boolean;
  onClose: () => void;
  voucherCode: string;
  onChangeVoucherCode: (value: string) => void;
  vouchers: VoucherPurchase[];
  vouchersLoading: boolean;
  selectedVoucher: VoucherPurchase | null;
  dropdownVisible: boolean;
  onToggleDropdown: () => void;
  onSelectVoucher: (voucher: VoucherPurchase) => void;
  onRefreshVouchers: () => void;
  onRedeem: () => void;
  redeeming: boolean;
  plans: WifiVoucherPlan[];
  loadingPlans: boolean;
  selectedPlanId: string | null;
  onSelectPlan: (planId: string) => void;
  paymentMethod: VoucherPaymentMethod;
  paymentOptions: { label: string; value: VoucherPaymentMethod }[];
  onSelectPaymentMethod: (method: VoucherPaymentMethod) => void;
  onPurchase: () => void;
  purchasing: boolean;
  error: string | null;
}

export function VoucherDeskModal({
  visible,
  onClose,
  voucherCode,
  onChangeVoucherCode,
  vouchers,
  vouchersLoading,
  selectedVoucher,
  dropdownVisible,
  onToggleDropdown,
  onSelectVoucher,
  onRefreshVouchers,
  onRedeem,
  redeeming,
  plans,
  loadingPlans,
  selectedPlanId,
  onSelectPlan,
  paymentMethod,
  paymentOptions,
  onSelectPaymentMethod,
  onPurchase,
  purchasing,
  error,
}: VoucherDeskModalProps) {
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId) ?? null;
  const canToggleDropdown = vouchers.length > 1;

  return (
    <Modal animationType="fade" onRequestClose={onClose} statusBarTranslucent transparent visible={visible}>
      <View style={styles.overlay}>
        <Pressable onPress={onClose} style={StyleSheet.absoluteFillObject} />
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>Voucher Desk</Text>
              <Text style={styles.subtitle}>Voucher input, backend voucher list, and online checkout in one place.</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons color={colors.textMuted} name="close" size={18} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionHeaderCopy}>
                  <Text style={styles.sectionTitle}>Use Voucher</Text>
                  <Text style={styles.caption}>Enter a code manually or pick one from the backend voucher list.</Text>
                </View>
                <AppButton
                  icon="refresh"
                  label="Refresh"
                  onPress={onRefreshVouchers}
                  variant="secondary"
                  loading={vouchersLoading}
                />
              </View>

              <View style={styles.inputShell}>
                <TextInput
                  autoCapitalize="characters"
                  autoCorrect={false}
                  onChangeText={onChangeVoucherCode}
                  placeholder="Enter voucher code"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                  value={voucherCode}
                />
                <Pressable
                  disabled={!canToggleDropdown}
                  onPress={onToggleDropdown}
                  style={[styles.inputAccessory, !canToggleDropdown ? styles.inputAccessoryDisabled : undefined]}
                >
                  <MaterialCommunityIcons
                    color={canToggleDropdown ? colors.primary : colors.textMuted}
                    name={dropdownVisible ? 'chevron-up' : 'chevron-down'}
                    size={20}
                  />
                </Pressable>
              </View>

              <Text style={styles.caption}>
                {vouchersLoading
                  ? 'Loading voucher list from the server.'
                  : vouchers.length === 0
                    ? 'No assigned vouchers are available from the backend yet.'
                    : vouchers.length === 1
                      ? '1 backend voucher is available for this account.'
                      : `${vouchers.length} backend vouchers are available for this account.`}
              </Text>

              {dropdownVisible ? (
                <View style={styles.dropdown}>
                  {vouchers.map((voucher) => {
                    const selected = voucher.voucherCode === voucherCode.trim().toUpperCase();
                    const disabled = voucher.status === 'expired';

                    return (
                      <Pressable
                        disabled={disabled}
                        key={voucher.id}
                        onPress={() => onSelectVoucher(voucher)}
                        style={[
                          styles.dropdownItem,
                          selected ? styles.dropdownItemActive : undefined,
                          disabled ? styles.dropdownItemDisabled : undefined,
                        ]}
                      >
                        <View style={styles.dropdownItemHeader}>
                          <Text style={styles.dropdownCode}>{voucher.voucherCode}</Text>
                          <Text style={[styles.statusPill, statusTone(voucher.status)]}>{statusLabel(voucher.status)}</Text>
                        </View>
                        <Text style={styles.dropdownMeta}>
                          {voucher.planName} • PHP {voucher.amountPhp}
                        </Text>
                        <Text style={styles.dropdownMeta}>Purchased {formatDateTime(voucher.purchasedAt)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {selectedVoucher ? (
                <View style={styles.selectedVoucherCard}>
                  <View style={styles.selectedVoucherHeader}>
                    <Text style={styles.selectedVoucherCode}>{selectedVoucher.voucherCode}</Text>
                    <Text style={[styles.statusPill, statusTone(selectedVoucher.status)]}>{statusLabel(selectedVoucher.status)}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Plan</Text>
                    <Text style={styles.infoValue}>{selectedVoucher.planName}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Paid via</Text>
                    <Text style={styles.infoValue}>{paymentMethodLabel(selectedVoucher.paymentMethod)}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Session window</Text>
                    <Text style={styles.infoValue}>{formatOptionalDateTime(selectedVoucher.expiresAt)}</Text>
                  </View>
                </View>
              ) : null}

              <AppButton
                disabled={!voucherCode.trim()}
                icon="wifi"
                label="Use voucher"
                loading={redeeming}
                onPress={onRedeem}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Buy Voucher</Text>
              <Text style={styles.caption}>Select a backend plan, choose a payment method, and issue another voucher.</Text>

              {loadingPlans && plans.length === 0 ? <Text style={styles.caption}>Loading voucher plans...</Text> : null}

              <View style={styles.planList}>
                {plans.map((plan) => {
                  const selected = selectedPlanId === plan.id;

                  return (
                    <Pressable
                      key={plan.id}
                      onPress={() => onSelectPlan(plan.id)}
                      style={[styles.planCard, selected ? styles.planCardActive : undefined]}
                    >
                      <View style={styles.planHeader}>
                        <View style={styles.planCopy}>
                          <Text style={styles.planName}>{plan.name}</Text>
                          <Text style={styles.planMeta}>{plan.validityLabel}</Text>
                        </View>
                        <Text style={styles.planPrice}>PHP {plan.pricePhp}</Text>
                      </View>
                      <Text style={styles.planMeta}>{plan.speedLabel}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.choiceWrap}>
                {paymentOptions.map((option) => (
                  <FilterChip
                    active={paymentMethod === option.value}
                    key={option.value}
                    label={option.label}
                    onPress={() => onSelectPaymentMethod(option.value)}
                  />
                ))}
              </View>

              {selectedPlan ? (
                <Text style={styles.caption}>
                  Selected plan: {selectedPlan.name} for PHP {selectedPlan.pricePhp}.
                </Text>
              ) : null}

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <AppButton
                disabled={!selectedPlan}
                icon="credit-card-outline"
                label={selectedPlan ? `Buy ${selectedPlan.name}` : 'Select a plan'}
                loading={purchasing}
                onPress={onPurchase}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function paymentMethodLabel(value: VoucherPaymentMethod) {
  if (value === 'gcash') {
    return 'GCash';
  }

  if (value === 'maya') {
    return 'Maya';
  }

  return 'Coins';
}

function statusLabel(status: VoucherPurchase['status']) {
  if (status === 'ready') {
    return 'Ready';
  }

  if (status === 'active') {
    return 'Active';
  }

  return 'Expired';
}

function statusTone(status: VoucherPurchase['status']) {
  if (status === 'ready') {
    return styles.statusReady;
  }

  if (status === 'active') {
    return styles.statusActive;
  }

  return styles.statusExpired;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 17, 25, 0.52)',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  card: {
    flex: 1,
    maxHeight: '88%',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 22,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
  },
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  sectionHeaderCopy: {
    flex: 1,
    gap: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 15,
  },
  caption: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 17,
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    minHeight: 48,
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    paddingHorizontal: spacing.md,
    letterSpacing: 1.4,
  },
  inputAccessory: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    backgroundColor: colors.secondary,
  },
  inputAccessoryDisabled: {
    opacity: 0.6,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  dropdownItem: {
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemActive: {
    backgroundColor: colors.primarySoft,
  },
  dropdownItemDisabled: {
    opacity: 0.55,
  },
  dropdownItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  dropdownCode: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 13,
    letterSpacing: 1.2,
  },
  dropdownMeta: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 16,
  },
  selectedVoucherCard: {
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#CDEBDC',
    backgroundColor: '#F3FBF7',
    padding: spacing.md,
  },
  selectedVoucherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  selectedVoucherCode: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 16,
    letterSpacing: 1.3,
  },
  statusPill: {
    borderRadius: radius.pill,
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  statusReady: {
    backgroundColor: colors.warningSoft,
    color: colors.warning,
  },
  statusActive: {
    backgroundColor: colors.successSoft,
    color: colors.success,
  },
  statusExpired: {
    backgroundColor: colors.secondary,
    color: colors.textMuted,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  planList: {
    gap: spacing.sm,
  },
  planCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    gap: 6,
  },
  planCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  planCopy: {
    flex: 1,
    gap: 2,
  },
  planName: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  planMeta: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 16,
  },
  planPrice: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
  },
  choiceWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  errorText: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
});
