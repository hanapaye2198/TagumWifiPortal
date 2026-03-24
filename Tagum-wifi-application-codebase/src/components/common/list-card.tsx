import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, shadows, spacing, typography } from '@/constants/tokens';

interface ListCardProps {
  title: string;
  subtitle: string;
  icon: string;
  meta?: string;
  badgeLabel?: string;
  onPress?: () => void;
  accentColor?: string;
}

export function ListCard({
  title,
  subtitle,
  icon,
  meta,
  badgeLabel,
  onPress,
  accentColor = colors.primary,
}: ListCardProps) {
  const content = (
    <>
      <View style={[styles.iconWrap, { backgroundColor: `${accentColor}15` }]}>
        <MaterialCommunityIcons color={accentColor} name={icon as never} size={22} />
      </View>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {badgeLabel ? <Text style={styles.badge}>{badgeLabel}</Text> : null}
        </View>
        <Text numberOfLines={2} style={styles.subtitle}>
          {subtitle}
        </Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </View>
    </>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        {content}
      </Pressable>
    );
  }

  return <View style={styles.card}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'flex-start',
    ...shadows.card,
  },
  pressed: {
    opacity: 0.95,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: spacing.xs - 2,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  meta: {
    color: colors.textMuted,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
  },
  badge: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
});
