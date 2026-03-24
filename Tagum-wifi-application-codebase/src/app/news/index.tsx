import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ListCard } from '@/components/common/list-card';
import { SearchInput } from '@/components/common/search-input';
import { ScreenHeader } from '@/components/common/screen-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { formatDateTime } from '@/lib/date';
import { getNewsArticles } from '@/services/news-service';

export default function NewsScreen() {
  const [search, setSearch] = useState('');
  const newsQuery = useResourceQuery(['news-list'], getNewsArticles);

  const filtered = (newsQuery.data?.data ?? []).filter((item) => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return true;
    }

    return (
      item.title.toLowerCase().includes(term) ||
      item.summary.toLowerCase().includes(term) ||
      item.source.toLowerCase().includes(term) ||
      (item.category?.toLowerCase().includes(term) ?? false)
    );
  });

  return (
    <Screen refreshControl={<RefreshControl onRefresh={() => newsQuery.refresh()} refreshing={newsQuery.isRefetching} />}>
      <ScreenHeader
        onBack={() => router.back()}
        subtitle="Stories approved from the Tagum public news feed."
        title="News"
      />

      <View style={styles.copy}>
        <Text style={styles.title}>Latest stories</Text>
        <Text style={styles.subtitle}>
          Browse publicly approved news articles delivered by the Laravel backend.
        </Text>
      </View>

      <SearchInput onChangeText={setSearch} placeholder="Search news..." value={search} />

      {newsQuery.isLoading && !newsQuery.data ? (
        <View style={styles.stack}>
          <LoadingCard />
          <LoadingCard />
          <LoadingCard />
        </View>
      ) : filtered.length ? (
        <View style={styles.stackCompact}>
          {filtered.map((article) => (
            <ListCard
              accentColor={colors.primary}
              icon="newspaper-variant-outline"
              key={article.id}
              meta={`${formatDateTime(article.publishedAt)} · ${article.source}`}
              onPress={() => router.push({ pathname: '/news/[id]', params: { id: article.id } })}
              subtitle={article.summary}
              title={article.title}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          message="Approved news articles will appear here after they are published from the admin moderation screen."
          title="No news published yet"
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  copy: {
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 22,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  stack: {
    gap: spacing.sm,
  },
  stackCompact: {
    gap: spacing.xs,
  },
});
