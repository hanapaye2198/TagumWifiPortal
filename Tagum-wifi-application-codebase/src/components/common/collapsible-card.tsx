import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, spacing, typography } from '@/constants/tokens';

import { AppCard } from './app-card';

interface CollapsibleCardProps {
  title: string;
  subtitle?: string;
  icon?: string;
  expanded: boolean;
  onToggle: () => void;
  summary?: ReactNode;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function CollapsibleCard({
  title,
  subtitle,
  icon,
  expanded,
  onToggle,
  summary,
  children,
  style,
}: CollapsibleCardProps) {
  return (
    <AppCard style={style}>
      <Pressable onPress={onToggle} style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
        <View style={styles.copy}>
          <View style={styles.titleRow}>
            {icon ? <MaterialCommunityIcons color={colors.primary} name={icon as never} size={16} /> : null}
            <Text style={styles.title}>{title}</Text>
          </View>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <MaterialCommunityIcons
          color={colors.textMuted}
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
        />
      </Pressable>

      {summary ? <View style={styles.summary}>{summary}</View> : null}

      {expanded && children ? (
        <View style={[styles.content, summary ? styles.contentWithDivider : undefined]}>{children}</View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 17,
  },
  summary: {
    gap: spacing.sm,
  },
  content: {
    gap: spacing.sm,
  },
  contentWithDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  pressed: {
    opacity: 0.92,
  },
});
