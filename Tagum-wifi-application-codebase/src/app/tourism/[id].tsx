import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { AppCard } from '@/components/common/app-card';
import { Badge } from '@/components/common/badge';
import { ScreenHeader } from '@/components/common/screen-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getTourismPlaces } from '@/services/tourism-service';

export default function TourismDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tourismQuery = useResourceQuery(['tourism-detail'], getTourismPlaces);
  const place = tourismQuery.data?.data.find((item) => item.id === id) ?? null;

  if (tourismQuery.isLoading && !tourismQuery.data) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Tourism" />
        <LoadingCard />
        <LoadingCard />
      </Screen>
    );
  }

  if (!place) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Tourism" />
        <EmptyState message="The selected place could not be found." title="Place unavailable" />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader onBack={() => router.back()} subtitle={place.category} title="Destination" />

      <LinearGradient colors={[place.accentStart, place.accentEnd]} style={styles.hero}>
        <Badge label={place.category} tone="primary" />
        <Text style={styles.heroTitle}>{place.name}</Text>
        <Text style={styles.heroText}>{place.description}</Text>
      </LinearGradient>

      <AppCard>
        <Text style={styles.sectionTitle}>Visitor Information</Text>
        <Text style={styles.metaLabel}>Location</Text>
        <Text style={styles.body}>{place.location}</Text>
        <Text style={styles.metaLabel}>Visiting Hours</Text>
        <Text style={styles.body}>{place.visitingHours}</Text>
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Highlights</Text>
        {place.highlights.map((item) => (
          <View key={item} style={styles.row}>
            <View style={styles.bullet} />
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Travel Notes</Text>
        {place.visitorInfo.map((item) => (
          <View key={item} style={styles.row}>
            <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Map Placeholder</Text>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapTitle}>Interactive routing and map overlays coming later</Text>
          <Text style={styles.body}>
            TODO: connect this card to live maps, route guidance, transport overlays, and destination navigation.
          </Text>
        </View>
      </AppCard>

      <AppButton
        label="Contact tourism office"
        onPress={() => router.push({ pathname: '/directory/[id]', params: { id: 'city-tourism-office' } })}
        variant="secondary"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  heroTitle: {
    color: colors.textInverse,
    fontFamily: typography.displayBold,
    fontSize: 22,
    lineHeight: 28,
  },
  heroText: {
    color: 'rgba(248, 251, 255, 0.88)',
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 20,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  metaLabel: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  body: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.accent,
    marginTop: 6,
  },
  mapPlaceholder: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundStrong,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  mapTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
});
