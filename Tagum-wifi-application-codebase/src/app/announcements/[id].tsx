import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components/common/app-card';
import { Badge } from '@/components/common/badge';
import { ListCard } from '@/components/common/list-card';
import { ScreenHeader } from '@/components/common/screen-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import {
  announcementCategoryAccentColors,
  announcementCategoryLabels,
} from '@/lib/content';
import { formatDateTime } from '@/lib/date';
import { getAnnouncements } from '@/services/announcement-service';
import { getBarangays } from '@/services/barangay-service';
import { getOfficeContacts } from '@/services/directory-service';

export default function AnnouncementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const announcementsQuery = useResourceQuery(['announcements-detail'], getAnnouncements);
  const barangaysQuery = useResourceQuery(['announcements-detail-barangays'], getBarangays);
  const officesQuery = useResourceQuery(['announcements-detail-offices'], getOfficeContacts);
  const announcement = announcementsQuery.data?.data.find((item) => item.id === id) ?? null;

  if (
    (announcementsQuery.isLoading && !announcementsQuery.data) ||
    (barangaysQuery.isLoading && !barangaysQuery.data) ||
    (officesQuery.isLoading && !officesQuery.data)
  ) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Announcement" />
        <LoadingCard />
        <LoadingCard />
      </Screen>
    );
  }

  if (!announcement) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Announcement" />
        <EmptyState message="The selected announcement could not be found." title="Announcement unavailable" />
      </Screen>
    );
  }

  const office = officesQuery.data?.data.find((item) => item.id === announcement.officeId) ?? null;
  const barangay = announcement.barangayId
    ? barangaysQuery.data?.data.find((item) => item.id === announcement.barangayId) ?? null
    : null;
  const accentColor = announcementCategoryAccentColors[announcement.category];

  return (
    <Screen>
      <ScreenHeader onBack={() => router.back()} subtitle={formatDateTime(announcement.publishedAt)} title="Announcement" />

      <AppCard>
        <View style={styles.topRow}>
          <View style={[styles.categoryChip, { backgroundColor: `${accentColor}14` }]}>
            <Text style={[styles.categoryText, { color: accentColor }]}>
              {announcementCategoryLabels[announcement.category]}
            </Text>
          </View>
          {announcement.isPinned ? <Badge label="Pinned" tone="primary" /> : null}
        </View>
        <Text style={styles.title}>{announcement.title}</Text>
        <Text style={styles.summary}>{announcement.summary}</Text>
        {office ? <Text style={styles.meta}>Published by {office.name}</Text> : null}
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Details</Text>
        {announcement.body.map((paragraph) => (
          <Text key={paragraph} style={styles.body}>
            {paragraph}
          </Text>
        ))}
      </AppCard>

      {announcement.tags.length ? (
        <AppCard>
          <Text style={styles.sectionTitle}>Tags</Text>
          <View style={styles.tagWrap}>
            {announcement.tags.map((tag) => (
              <Badge key={tag} label={tag} tone="neutral" />
            ))}
          </View>
        </AppCard>
      ) : null}

      {office ? (
        <AppCard>
          <Text style={styles.sectionTitle}>Publishing Office</Text>
          <ListCard
            accentColor={colors.primary}
            icon="office-building-outline"
            meta={office.phone}
            onPress={() => router.push({ pathname: '/directory/[id]', params: { id: office.id } })}
            subtitle={office.description}
            title={office.name}
          />
        </AppCard>
      ) : null}

      {barangay ? (
        <AppCard>
          <Text style={styles.sectionTitle}>Related Barangay</Text>
          <ListCard
            accentColor={colors.accent}
            icon="map-marker-radius-outline"
            meta={barangay.districtLabel}
            onPress={() => router.push({ pathname: '/barangays/[id]', params: { id: barangay.id } })}
            subtitle={barangay.summary}
            title={barangay.name}
          />
        </AppCard>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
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
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 20,
    lineHeight: 26,
  },
  summary: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 20,
  },
  meta: {
    color: colors.textMuted,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  body: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 20,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
