import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/tokens';

export function LoadingCard() {
  return (
    <View style={styles.card}>
      <View style={[styles.line, styles.lineShort]} />
      <View style={[styles.line, styles.lineMedium]} />
      <View style={[styles.line, styles.lineLong]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  line: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  lineShort: {
    width: '35%',
  },
  lineMedium: {
    width: '70%',
  },
  lineLong: {
    width: '88%',
  },
});
