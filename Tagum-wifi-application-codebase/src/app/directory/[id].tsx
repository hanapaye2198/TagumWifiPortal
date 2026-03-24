import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { AppCard } from '@/components/common/app-card';
import { Badge } from '@/components/common/badge';
import { ScreenHeader } from '@/components/common/screen-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getOfficeContacts } from '@/services/directory-service';
import { usePortalStore } from '@/stores/use-portal-store';

function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, '');
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function OfficeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const officesQuery = useResourceQuery(['directory-detail-offices'], getOfficeContacts);
  const office = officesQuery.data?.data.find((item) => item.id === id) ?? null;
  const savedOfficeIds = usePortalStore((state) => state.profile.savedOfficeIds);
  const toggleSavedOffice = usePortalStore((state) => state.toggleSavedOffice);

  if (officesQuery.isLoading && !officesQuery.data) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Office" />
        <LoadingCard />
        <LoadingCard />
      </Screen>
    );
  }

  if (!office) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Office" />
        <EmptyState message="The selected office could not be found." title="Office unavailable" />
      </Screen>
    );
  }

  const isSaved = savedOfficeIds.includes(office.id);

  return (
    <Screen>
      <ScreenHeader onBack={() => router.back()} subtitle={office.category.replace('-', ' ')} title="Directory Contact" />

      <AppCard>
        {office.isEmergency ? <Badge label="Emergency line" tone="danger" /> : null}
        <Text style={styles.title}>{office.name}</Text>
        <Text style={styles.body}>{office.description}</Text>
        <View style={styles.actionRow}>
          <AppButton label="Call office" onPress={() => Linking.openURL(`tel:${normalizePhone(office.phone)}`)} />
          {office.email ? (
            <AppButton label="Email" onPress={() => Linking.openURL(`mailto:${office.email}`)} variant="secondary" />
          ) : null}
        </View>
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <InfoRow label="Phone" value={office.phone} />
        {office.alternatePhone ? <InfoRow label="Alternate" value={office.alternatePhone} /> : null}
        {office.email ? <InfoRow label="Email" value={office.email} /> : null}
        <InfoRow label="Location" value={office.location} />
        <InfoRow label="Hours" value={office.officeHours} />
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Tags</Text>
        <View style={styles.tagWrap}>
          {office.tags.map((tag) => (
            <Badge key={tag} label={tag} tone="neutral" />
          ))}
        </View>
      </AppCard>

      <AppButton
        label={isSaved ? 'Remove saved contact' : 'Save contact'}
        onPress={() => toggleSavedOffice(office.id)}
        variant={isSaved ? 'secondary' : 'primary'}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 20,
    lineHeight: 26,
  },
  body: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  infoRow: {
    gap: 4,
    paddingBottom: spacing.xs,
  },
  infoLabel: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: colors.text,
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
