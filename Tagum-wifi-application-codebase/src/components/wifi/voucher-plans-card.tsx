import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CollapsibleCard } from '@/components/common/collapsible-card';
import { FilterChip } from '@/components/common/filter-chip';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import type { VoucherPaymentMethod, WifiVoucherPlan } from '@/types/models';

interface VoucherPlansCardProps {
  expanded: boolean;
  onToggle: () => void;
  plans: WifiVoucherPlan[];
  loading: boolean;
  hasOfficialAccess: boolean;
  selectedPlanId: string | null;
  onSelectPlan: (planId: string) => void;
  paymentMethod: VoucherPaymentMethod;
  paymentMethodLabels: Record<VoucherPaymentMethod, string>;
  paymentOptions: { label: string; value: VoucherPaymentMethod }[];
  onSelectPaymentMethod: (method: VoucherPaymentMethod) => void;
  hasPortalRegistration: boolean;
  voucherError: string | null;
}

export function VoucherPlansCard({
  expanded,
  onToggle,
  plans,
  loading,
  hasOfficialAccess,
  selectedPlanId,
  onSelectPlan,
  paymentMethod,
  paymentMethodLabels,
  paymentOptions,
  onSelectPaymentMethod,
  hasPortalRegistration,
  voucherError,
}: VoucherPlansCardProps) {
  const selectedPlan = plans.find((item) => item.id === selectedPlanId) ?? null;
  const minimumPlanPrice = plans.length > 0 ? Math.min(...plans.map((plan) => plan.pricePhp)) : null;

  return (
    <CollapsibleCard
      expanded={expanded}
      icon="ticket-confirmation-outline"
      onToggle={onToggle}
      subtitle="Paid hotspot access with online checkout."
      summary={
        <View style={styles.summaryStack}>
          <Text style={styles.summaryTitle}>
            {selectedPlan ? `${selectedPlan.name} - PHP ${selectedPlan.pricePhp}` : 'Loading plans'}
          </Text>
          <Text style={styles.caption}>
            {minimumPlanPrice !== null ? `Plans start at PHP ${minimumPlanPrice}.` : 'Plans are loading.'} Payment method:{' '}
            {paymentMethodLabels[paymentMethod]}.
          </Text>
        </View>
      }
      title="Voucher plans"
    >
      <Text style={styles.body}>
        This hotspot uses a paid voucher model, similar to a peso WiFi setup. Select one plan, pay online, then use the generated code on the captive portal page.
      </Text>
      <Text style={styles.caption}>
        {minimumPlanPrice !== null ? `Lowest voucher price: PHP ${minimumPlanPrice}.` : 'Voucher rates are loading.'}
      </Text>

      {loading && !plans.length ? (
        <Text style={styles.caption}>Loading voucher plans...</Text>
      ) : (
        <View style={styles.planList}>
          {plans.map((plan) => {
            const selected = selectedPlanId === plan.id;

            return (
              <Pressable
                key={plan.id}
                onPress={() => onSelectPlan(plan.id)}
                style={[styles.planSelector, selected ? styles.planSelectorActive : undefined]}
              >
                <View style={styles.planSelectorRow}>
                  <View style={styles.planSelectorCopy}>
                    <Text style={styles.planName}>{plan.name}</Text>
                    <Text style={styles.planCompactMeta}>{plan.validityLabel}</Text>
                  </View>
                  <View style={styles.planPriceWrap}>
                    <Text style={styles.planCurrency}>PHP</Text>
                    <Text style={styles.planPrice}>{plan.pricePhp}</Text>
                  </View>
                </View>

                {selected ? (
                  <View style={styles.selectedPlanContent}>
                    <Text style={styles.planDescription}>{plan.description}</Text>
                    <View style={styles.planMetaRow}>
                      <View style={styles.planMetaPill}>
                        <Text style={styles.planMetaText}>{plan.validityLabel}</Text>
                      </View>
                      <View style={styles.planMetaPill}>
                        <Text style={styles.planMetaText}>{plan.speedLabel}</Text>
                      </View>
                    </View>
                    <View style={styles.planFeatureStack}>
                      {plan.featureBullets.map((feature) => (
                        <Text key={feature} style={styles.planFeatureText}>
                          {`- ${feature}`}
                        </Text>
                      ))}
                    </View>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}

      <Text style={styles.fieldLabel}>Online payment method</Text>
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

      {voucherError ? <Text style={styles.errorText}>{voucherError}</Text> : null}
      {!hasOfficialAccess ? (
        <Text style={styles.caption}>Join the official hotspot or scan the official QR first before paying for a plan.</Text>
      ) : null}
      {!hasPortalRegistration ? (
        <Text style={styles.caption}>Complete hotspot account setup first before paying for a plan.</Text>
      ) : null}
      <Text style={styles.caption}>Local development uses a mock checkout page; production can replace it with a real gateway later.</Text>
    </CollapsibleCard>
  );
}

const styles = StyleSheet.create({
  summaryStack: {
    gap: 4,
  },
  summaryTitle: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  body: {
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
  planList: {
    gap: spacing.sm,
  },
  planSelector: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    gap: spacing.sm,
  },
  planSelectorActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  planSelectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  planSelectorCopy: {
    flex: 1,
    gap: 2,
  },
  planName: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 15,
  },
  planCompactMeta: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
  },
  selectedPlanContent: {
    gap: spacing.sm,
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
  fieldLabel: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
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
