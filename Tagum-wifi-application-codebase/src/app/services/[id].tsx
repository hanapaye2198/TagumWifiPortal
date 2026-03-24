import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { AppCard } from '@/components/common/app-card';
import { Badge } from '@/components/common/badge';
import { ListCard } from '@/components/common/list-card';
import { ScreenHeader } from '@/components/common/screen-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getOfficeContacts } from '@/services/directory-service';
import { getServiceCategories } from '@/services/service-service';
import { usePortalStore } from '@/stores/use-portal-store';

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const servicesQuery = useResourceQuery(['services-detail'], getServiceCategories);
  const officesQuery = useResourceQuery(['services-detail-offices'], getOfficeContacts);
  const service = servicesQuery.data?.data.find((item) => item.id === id) ?? null;
  const bookmarkedIds = usePortalStore((state) => state.profile.bookmarkedServiceIds);
  const toggleBookmarkedService = usePortalStore((state) => state.toggleBookmarkedService);

  if ((servicesQuery.isLoading && !servicesQuery.data) || (officesQuery.isLoading && !officesQuery.data)) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Service" />
        <LoadingCard />
        <LoadingCard />
      </Screen>
    );
  }

  if (!service) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Service" />
        <EmptyState message="The selected service could not be found." title="Service unavailable" />
      </Screen>
    );
  }

  const office = officesQuery.data?.data.find((item) => item.id === service.officeId) ?? null;
  const isBookmarked = bookmarkedIds.includes(service.id);

  return (
    <Screen>
      <ScreenHeader onBack={() => router.back()} subtitle="Smart City Services" title={service.shortTitle} />

      <AppCard>
        <View style={[styles.iconWrap, { backgroundColor: `${service.accentColor}12` }]}>
          <MaterialCommunityIcons color={service.accentColor} name={service.icon as never} size={26} />
        </View>
        <Badge label="Service module" tone="primary" />
        <Text style={styles.title}>{service.title}</Text>
        <Text style={styles.body}>{service.overview}</Text>
        {office ? <Text style={styles.meta}>Handled by {office.name}</Text> : null}
        <AppButton
          label={isBookmarked ? 'Remove bookmark' : 'Bookmark service'}
          onPress={() => toggleBookmarkedService(service.id)}
          variant={isBookmarked ? 'secondary' : 'primary'}
        />
      </AppCard>

      {office ? (
        <AppCard>
          <Text style={styles.sectionTitle}>Handling Office</Text>
          <ListCard
            accentColor={service.accentColor}
            icon="office-building-outline"
            meta={office.phone}
            onPress={() => router.push({ pathname: '/directory/[id]', params: { id: office.id } })}
            subtitle={office.description}
            title={office.name}
          />
        </AppCard>
      ) : null}

      <AppCard>
        <Text style={styles.sectionTitle}>Eligibility and Audience</Text>
        {service.eligibility.map((item) => (
          <View key={item} style={styles.row}>
            <View style={[styles.bullet, { backgroundColor: service.accentColor }]} />
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>How to Use This Module</Text>
        {service.instructions.map((item, index) => (
          <View key={item} style={styles.row}>
            <View style={[styles.stepBadge, { backgroundColor: `${service.accentColor}12` }]}>
              <Text style={[styles.stepText, { color: service.accentColor }]}>{index + 1}</Text>
            </View>
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Module Coverage</Text>
        {service.featureBullets.map((item) => (
          <View key={item} style={styles.row}>
            <View style={[styles.bullet, { backgroundColor: colors.accent }]} />
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
        <Text style={styles.note}>
          TODO: connect this module to real service workflows, forms, and authentication when the backend is ready.
        </Text>
      </AppCard>

      {service.id === 'tourism-experience' ? (
        <AppButton label="Open tourism module" onPress={() => router.push('/tourism')} variant="secondary" />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 20,
    lineHeight: 26,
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
    marginTop: 6,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
  },
  note: {
    color: colors.textMuted,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
    lineHeight: 17,
  },
});
