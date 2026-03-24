import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/common/screen-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LastUpdatedText } from '@/components/feedback/last-updated';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getTourismPlaces } from '@/services/tourism-service';

function getCategoryIcon(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes('landmark')) {
    return { name: 'star-four-points-outline' as const, color: colors.civicAmber };
  }

  if (normalized.includes('open') || normalized.includes('nature')) {
    return { name: 'palm-tree' as const, color: colors.civicGreen };
  }

  if (normalized.includes('event') || normalized.includes('culture')) {
    return { name: 'calendar-star' as const, color: colors.primary };
  }

  if (normalized.includes('civic')) {
    return { name: 'city-variant-outline' as const, color: colors.civicBlue };
  }

  return { name: 'map-marker-radius-outline' as const, color: colors.primary };
}

export default function TourismScreen() {
  const tourismQuery = useResourceQuery(['tourism-places'], getTourismPlaces);
  const places = tourismQuery.data?.data ?? [];

  return (
    <Screen
      refreshControl={<RefreshControl onRefresh={() => tourismQuery.refresh()} refreshing={tourismQuery.isRefetching} />}
    >
      <ScreenHeader onBack={() => router.back()} subtitle="Visitor guidance, city landmarks, and destination highlights" title="Tourism" />

      <LinearGradient colors={[colors.heroStart, colors.heroEnd]} style={styles.heroCard}>
        <Text style={styles.heroTitle}>Discover Tagum City</Text>
        <Text style={styles.heroText}>
          The Palm City of the South. Explore attractions, civic destinations, events, and visitor-friendly stops inside the official city portal.
        </Text>
      </LinearGradient>

      {tourismQuery.isLoading && !tourismQuery.data ? (
        <>
          <LoadingCard />
          <LoadingCard />
        </>
      ) : places.length ? (
        <View style={styles.stack}>
          {places.map((place) => {
            const icon = getCategoryIcon(place.category);

            return (
              <Pressable
                key={place.id}
                onPress={() => router.push({ pathname: '/tourism/[id]', params: { id: place.id } })}
                style={({ pressed }) => [styles.placeCard, pressed && styles.pressed]}
              >
                <View style={styles.categoryRow}>
                  <MaterialCommunityIcons color={icon.color} name={icon.name} size={16} />
                  <Text style={styles.categoryText}>{place.category}</Text>
                </View>
                <Text style={styles.placeTitle}>{place.name}</Text>
                <Text style={styles.placeDescription}>{place.description}</Text>
                <View style={styles.locationRow}>
                  <MaterialCommunityIcons color={colors.textMuted} name="map-marker-outline" size={14} />
                  <Text style={styles.locationText}>{place.location}</Text>
                </View>
                {place.visitorInfo[0] ? <Text style={styles.visitInfo}>Info: {place.visitorInfo[0]}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <EmptyState message="Destination cards will appear here when content is loaded." title="No featured places yet" />
      )}

      <View style={styles.mapPlaceholder}>
        <MaterialCommunityIcons color={colors.textMuted} name="map-search-outline" size={28} />
        <Text style={styles.mapTitle}>Interactive Map</Text>
        <Text style={styles.mapBody}>
          Coming soon. This area is ready for live maps, route guidance, and tourism wayfinding when backend services are available.
        </Text>
      </View>

      <LastUpdatedText lastUpdated={tourismQuery.data?.lastUpdated} source={tourismQuery.data?.source} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  heroTitle: {
    color: colors.textInverse,
    fontFamily: typography.displayBold,
    fontSize: 16,
  },
  heroText: {
    color: 'rgba(255,255,255,0.84)',
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  stack: {
    gap: spacing.sm,
  },
  placeCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: spacing.xs,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryText: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  placeTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  placeDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
  },
  visitInfo: {
    color: colors.primary,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  mapPlaceholder: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundStrong,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  mapTitle: {
    color: colors.textMuted,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  mapBody: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
});
