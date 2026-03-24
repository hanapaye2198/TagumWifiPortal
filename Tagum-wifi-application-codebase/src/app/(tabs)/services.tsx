import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, shadows, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getServiceCategories } from '@/services/service-service';

export default function ServicesScreen() {
  const servicesQuery = useResourceQuery(['services-tab'], getServiceCategories);

  return (
    <Screen
      refreshControl={<RefreshControl onRefresh={() => servicesQuery.refresh()} refreshing={servicesQuery.isRefetching} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>City Services</Text>
        <Text style={styles.subtitle}>
          Browse Smart City Tagum services across healthcare, welfare, education, tourism, and more.
        </Text>
      </View>

      {servicesQuery.isLoading && !servicesQuery.data ? (
        <View style={styles.grid}>
          <LoadingCard />
          <LoadingCard />
        </View>
      ) : (
        <View style={styles.grid}>
          {(servicesQuery.data?.data ?? []).map((service) => (
            <Pressable
              key={service.id}
              onPress={() => router.push({ pathname: '/services/[id]', params: { id: service.id } })}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <View style={[styles.iconWrap, { backgroundColor: `${service.accentColor}12` }]}>
                <MaterialCommunityIcons color={service.accentColor} name={service.icon as never} size={24} />
              </View>
              <Text style={styles.cardTitle}>{service.title}</Text>
              <Text numberOfLines={2} style={styles.cardDescription}>
                {service.description}
              </Text>
              <Text style={[styles.cardMeta, { color: service.accentColor }]}>
                {service.featureBullets.length} service{service.featureBullets.length > 1 ? 's' : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  card: {
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadows.card,
  },
  iconWrap: {
    alignSelf: 'flex-start',
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 12,
    marginBottom: spacing.sm,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  cardDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  cardMeta: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    marginTop: spacing.sm,
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
});
