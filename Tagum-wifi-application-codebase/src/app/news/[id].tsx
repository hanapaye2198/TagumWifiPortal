import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Image, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { AppCard } from '@/components/common/app-card';
import { Badge } from '@/components/common/badge';
import { ScreenHeader } from '@/components/common/screen-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { formatDateTime } from '@/lib/date';
import { getNewsArticles } from '@/services/news-service';

export default function NewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const newsQuery = useResourceQuery(['news-detail'], getNewsArticles);
  const article = newsQuery.data?.data.find((item) => item.id === id) ?? null;

  if (newsQuery.isLoading && !newsQuery.data) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="News" />
        <LoadingCard />
        <LoadingCard />
      </Screen>
    );
  }

  if (!article) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="News" />
        <EmptyState message="The selected news article could not be found." title="News article unavailable" />
      </Screen>
    );
  }

  const currentArticle = article;
  const paragraphs = currentArticle.content
    .split(/\r?\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const bodyParagraphs = paragraphs.length ? paragraphs : [currentArticle.summary];

  async function openSourceArticle() {
    await Linking.openURL(currentArticle.url);
  }

  return (
    <Screen>
      <ScreenHeader onBack={() => router.back()} subtitle={formatDateTime(currentArticle.publishedAt)} title="News" />

      <AppCard>
        <View style={styles.topRow}>
          <Badge label={currentArticle.category ?? 'News'} tone="primary" />
          <Text style={styles.source}>{currentArticle.source}</Text>
        </View>
        <Text style={styles.title}>{currentArticle.title}</Text>
        <Text style={styles.summary}>{currentArticle.summary}</Text>
        {currentArticle.imageUrl ? <Image resizeMode="cover" source={{ uri: currentArticle.imageUrl }} style={styles.image} /> : null}
        <View style={styles.buttonRow}>
          <AppButton icon="open-in-new" label="Open source article" onPress={openSourceArticle} />
        </View>
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Story</Text>
        {bodyParagraphs.map((paragraph, index) => (
          <Text key={`${currentArticle.id}-${index}`} style={styles.body}>
            {paragraph}
          </Text>
        ))}
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Source Details</Text>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Published</Text>
          <Text style={styles.metaValue}>{formatDateTime(currentArticle.publishedAt)}</Text>
        </View>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Source</Text>
          <Text style={styles.metaValue}>{currentArticle.source}</Text>
        </View>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Original Link</Text>
          <Text style={styles.link}>{currentArticle.url}</Text>
        </View>
      </AppCard>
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
  source: {
    flex: 1,
    textAlign: 'right',
    color: colors.textMuted,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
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
  image: {
    width: '100%',
    height: 188,
    borderRadius: radius.lg,
  },
  buttonRow: {
    gap: spacing.sm,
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
  metaBlock: {
    gap: 4,
  },
  metaLabel: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  metaValue: {
    color: colors.text,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 19,
  },
  link: {
    color: colors.primary,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
    lineHeight: 18,
  },
});
