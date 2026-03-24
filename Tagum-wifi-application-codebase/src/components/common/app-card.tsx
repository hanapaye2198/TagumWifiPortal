import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, shadows, spacing } from '@/constants/tokens';

interface AppCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  gradientColors?: readonly [string, string] | readonly [string, string, string];
}

export function AppCard({ children, style, onPress, gradientColors }: AppCardProps) {
  const innerStyle = [styles.card, style];

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
        {gradientColors ? (
          <LinearGradient colors={gradientColors} style={innerStyle}>
            {children}
          </LinearGradient>
        ) : (
          <View style={innerStyle}>{children}</View>
        )}
      </Pressable>
    );
  }

  if (gradientColors) {
    return <LinearGradient colors={gradientColors} style={innerStyle}>{children}</LinearGradient>;
  }

  return <View style={innerStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.card,
  },
  pressed: {
    opacity: 0.98,
    transform: [{ scale: 0.98 }],
  },
});
