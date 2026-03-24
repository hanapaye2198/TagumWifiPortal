import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnnouncementCard } from '@/components/common/announcement-card';
import { FilterChip } from '@/components/common/filter-chip';
import { SearchInput } from '@/components/common/search-input';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getAnnouncements } from '@/services/announcement-service';
import type { AnnouncementCategory } from '@/types/models';

const categories: { value: AnnouncementCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'city-hall', label: 'City Hall' },
  { value: 'health', label: 'Health' },
  { value: 'education', label: 'Education' },
  { value: 'disaster', label: 'Disaster' },
  { value: 'tourism', label: 'Tourism' },
  { value: 'traffic', label: 'Traffic' },
  { value: 'social-welfare', label: 'Welfare' },
];

export default function AnnouncementsScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<AnnouncementCategory | 'all'>('all');
  const announcementsQuery = useResourceQuery(['announcements-tab'], getAnnouncements);
  const hasFilters = search.trim().length > 0 || activeCategory !== 'all';

  const filtered = (announcementsQuery.data?.data ?? []).filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.trim().toLowerCase()) ||
      item.summary.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const pinned = filtered.filter((item) => item.isPinned);
  const rest = filtered.filter((item) => !item.isPinned);

  return (
    <Screen
      refreshControl={<RefreshControl onRefresh={() => announcementsQuery.refresh()} refreshing={announcementsQuery.isRefetching} />}
    >
      <Text style={styles.title}>Announcements</Text>

      <SearchInput onChangeText={setSearch} placeholder="Search announcements..." value={search} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chipRow}>
          {categories.map((category) => (
            <FilterChip
              active={activeCategory === category.value}
              key={category.value}
              label={category.label}
              onPress={() => setActiveCategory(category.value)}
            />
          ))}
        </View>
      </ScrollView>

      {announcementsQuery.isLoading && !announcementsQuery.data ? (
        <View style={styles.stack}>
          <LoadingCard />
          <LoadingCard />
          <LoadingCard />
        </View>
      ) : (
        <>
          {pinned.length ? (
            <View style={styles.stack}>
              {pinned.map((announcement) => (
                <AnnouncementCard
                  announcement={announcement}
                  key={announcement.id}
                  onPress={() => router.push({ pathname: '/announcements/[id]', params: { id: announcement.id } })}
                  variant="featured"
                />
              ))}
            </View>
          ) : null}

          {rest.length ? (
            <View style={styles.stackCompact}>
              {rest.map((announcement) => (
                <AnnouncementCard
                  announcement={announcement}
                  key={announcement.id}
                  onPress={() => router.push({ pathname: '/announcements/[id]', params: { id: announcement.id } })}
                />
              ))}
            </View>
          ) : null}

          {!filtered.length ? (
            <EmptyState
              message={
                hasFilters
                  ? 'No announcements matched the current search or category filter.'
                  : 'Announcements will appear here after the app syncs with the public server feed.'
              }
              title={hasFilters ? 'No announcements found' : 'No announcements published yet'}
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 22,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingBottom: 2,
  },
  stack: {
    gap: spacing.sm,
  },
  stackCompact: {
    gap: spacing.xs,
  },
});
