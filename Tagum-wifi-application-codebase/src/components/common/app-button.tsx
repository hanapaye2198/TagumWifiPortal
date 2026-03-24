import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/constants/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variantMap = {
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    color: colors.textInverse,
  },
  secondary: {
    backgroundColor: colors.secondary,
    borderColor: colors.border,
    color: colors.text,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: colors.primary,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
    color: colors.textInverse,
  },
} as const;

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  loading?: boolean;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  accessibilityLabel,
  disabled = false,
  loading = false,
}: AppButtonProps) {
  const tone = variantMap[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: tone.backgroundColor,
          borderColor: tone.borderColor,
        },
        isDisabled && styles.buttonDisabled,
        pressed && !isDisabled && styles.buttonPressed,
      ]}
    >
      <View style={styles.buttonInner}>
        {loading ? <ActivityIndicator color={tone.color} size="small" /> : null}
        {!loading && icon ? <MaterialCommunityIcons color={tone.color} name={icon as never} size={18} /> : null}
        <Text style={[styles.label, { color: tone.color }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 42,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  label: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
});
