import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/constants/tokens';

type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

const toneMap = {
  neutral: { backgroundColor: colors.surfaceMuted, color: colors.textMuted },
  primary: { backgroundColor: colors.primarySoft, color: colors.primaryDeep },
  success: { backgroundColor: colors.successSoft, color: colors.success },
  warning: { backgroundColor: colors.warningSoft, color: '#8A5B09' },
  danger: { backgroundColor: colors.dangerSoft, color: colors.danger },
} as const;

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  return (
    <View style={[styles.badge, { backgroundColor: toneMap[tone].backgroundColor }]}>
      <Text style={[styles.label, { color: toneMap[tone].color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  label: {
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
