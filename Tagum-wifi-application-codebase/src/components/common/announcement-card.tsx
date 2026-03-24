import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/constants/tokens';
import {
  announcementCategoryAccentColors,
  announcementCategoryLabels,
} from '@/lib/content';
import { formatDateTime } from '@/lib/date';
import type { Announcement } from '@/types/models';

interface AnnouncementCardProps {
  announcement: Announcement;
  onPress?: () => void;
  variant?: 'compact' | 'featured';
}

export function AnnouncementCard({
  announcement,
  onPress,
  variant = 'compact',
}: AnnouncementCardProps) {
  const accentColor = announcementCategoryAccentColors[announcement.category];

  if (variant === 'featured') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.featuredCard, pressed && styles.pressed]}
      >
        <View style={styles.featuredMetaRow}>
          <View style={[styles.categoryChip, { backgroundColor: `${accentColor}14` }]}>
            <Text style={[styles.categoryText, { color: accentColor }]}>
              {announcementCategoryLabels[announcement.category]}
            </Text>
          </View>
          {announcement.isPinned ? <Text style={styles.pinnedText}>Pinned</Text> : null}
        </View>
        <Text style={styles.featuredTitle}>{announcement.title}</Text>
        <Text style={styles.featuredSummary}>{announcement.summary}</Text>
        <View style={styles.bottomRow}>
          <Text style={styles.meta}>{formatDateTime(announcement.publishedAt)}</Text>
          <MaterialCommunityIcons color={colors.textMuted} name="chevron-right" size={16} />
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.compactCard, pressed && styles.pressed]}>
      <View style={styles.compactCopy}>
        <View style={styles.compactMetaRow}>
          <View style={[styles.categoryChip, { backgroundColor: `${accentColor}14` }]}>
            <Text style={[styles.categoryText, { color: accentColor }]}>
              {announcementCategoryLabels[announcement.category]}
            </Text>
          </View>
        </View>
        <Text style={styles.compactTitle}>{announcement.title}</Text>
        <Text style={styles.meta}>{formatDateTime(announcement.publishedAt)}</Text>
      </View>
      <MaterialCommunityIcons color={colors.textMuted} name="chevron-right" size={16} style={styles.compactChevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: spacing.md,
    ...shadows.card,
  },
  compactCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 12,
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
  compactCopy: {
    flex: 1,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  compactMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 4,
  },
  categoryChip: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  categoryText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  pinnedText: {
    color: colors.primary,
    fontFamily: typography.bodyMedium,
    fontSize: 10,
  },
  featuredTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  featuredSummary: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  compactTitle: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    lineHeight: 19,
  },
  meta: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 10,
    marginTop: spacing.sm,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  compactChevron: {
    marginTop: 4,
  },
});
