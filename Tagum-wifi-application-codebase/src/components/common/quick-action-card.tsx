import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, shadows, spacing, typography } from '@/constants/tokens';

interface QuickActionCardProps {
  icon: string;
  label: string;
  color: string;
  onPress: () => void;
  width?: number;
}

export function QuickActionCard({ icon, label, color, onPress, width }: QuickActionCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, width ? { width } : null, pressed && styles.pressed]}>
      <View style={[styles.iconWrap, { backgroundColor: `${color}12` }]}>
        <MaterialCommunityIcons color={color} name={icon as never} size={20} />
      </View>
      <Text adjustsFontSizeToFit numberOfLines={2} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    minHeight: 136,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadows.card,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.98 }],
  },
});
