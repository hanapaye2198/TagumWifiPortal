import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/constants/tokens';
import type { EmergencyAlert } from '@/types/models';

interface AlertBannerProps {
  alert: EmergencyAlert;
  onPress?: () => void;
}

const severityStyle = {
  critical: {
    backgroundColor: colors.danger,
    textColor: colors.textInverse,
    iconColor: colors.textInverse,
    iconName: 'shield-alert-outline',
  },
  watch: {
    backgroundColor: colors.warning,
    textColor: colors.text,
    iconColor: colors.text,
    iconName: 'alert-outline',
  },
  info: {
    backgroundColor: colors.infoSoft,
    textColor: colors.text,
    iconColor: colors.civicSky,
    iconName: 'information-outline',
  },
} as const;

export function AlertBanner({ alert, onPress }: AlertBannerProps) {
  const tone = severityStyle[alert.severity];
  const Wrapper = onPress ? Pressable : View;

  return (
    <Wrapper onPress={onPress} style={({ pressed }: { pressed?: boolean }) => [styles.container, { backgroundColor: tone.backgroundColor }, pressed && styles.pressed]}>
      <MaterialCommunityIcons color={tone.iconColor} name={tone.iconName as never} size={20} style={styles.icon} />
      <View style={styles.copy}>
        <Text style={[styles.title, { color: tone.textColor }]}>{alert.title}</Text>
        <Text style={[styles.subtitle, { color: alert.severity === 'info' ? colors.textMuted : tone.textColor }]}>{alert.summary}</Text>
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  icon: {
    marginTop: 1,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    lineHeight: 18,
  },
  subtitle: {
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.96,
  },
});
