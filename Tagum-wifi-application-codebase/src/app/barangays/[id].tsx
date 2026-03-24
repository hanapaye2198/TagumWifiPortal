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
import { formatDateTime } from '@/lib/date';
import { getBarangays } from '@/services/barangay-service';
import { usePortalStore } from '@/stores/use-portal-store';

export default function BarangayDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const barangaysQuery = useResourceQuery(['barangay-detail'], getBarangays);
  const barangay = barangaysQuery.data?.data.find((item) => item.id === id) ?? null;
  const preferredBarangayId = usePortalStore((state) => state.profile.preferredBarangayId);
  const updateProfile = usePortalStore((state) => state.updateProfile);

  if (barangaysQuery.isLoading && !barangaysQuery.data) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Barangay" />
        <LoadingCard />
        <LoadingCard />
      </Screen>
    );
  }

  if (!barangay) {
    return (
      <Screen>
        <ScreenHeader onBack={() => router.back()} title="Barangay" />
        <EmptyState message="The selected barangay could not be found." title="Barangay unavailable" />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader onBack={() => router.back()} subtitle={barangay.districtLabel} title={barangay.name} />

      <LinearGradient colors={['rgba(16,144,163,0.12)', 'rgba(255,255,255,0.98)']} style={styles.heroCard}>
        {barangay.isPilot ? <Badge label="WiFi active" tone="primary" /> : null}
        <Text style={styles.title}>{barangay.name}</Text>
        <Text style={styles.body}>{barangay.summary}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{barangay.population.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Residents</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{barangay.areaHectares}</Text>
            <Text style={styles.statLabel}>Hectares</Text>
          </View>
        </View>
      </LinearGradient>

      <AppCard>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <Text style={styles.metaLabel}>Phone</Text>
        <Text style={styles.body}>{barangay.contactPhone}</Text>
        <Text style={styles.metaLabel}>Email</Text>
        <Text style={styles.body}>{barangay.contactEmail}</Text>
        <Text style={styles.metaLabel}>Address</Text>
        <Text style={styles.body}>{barangay.address}</Text>
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Facilities and Services</Text>
        <View style={styles.chipWrap}>
          {barangay.facilities.map((item) => (
            <View key={item} style={styles.facilityChip}>
              <Text style={styles.facilityChipText}>{item}</Text>
            </View>
          ))}
        </View>
      </AppCard>

      {barangay.highlights.length ? (
        <AppCard>
          <Text style={styles.sectionTitle}>Highlights</Text>
          {barangay.highlights.map((item) => (
            <View key={item} style={styles.row}>
              <View style={styles.bullet} />
              <Text style={styles.body}>{item}</Text>
            </View>
          ))}
        </AppCard>
      ) : null}

      <AppCard>
        <Text style={styles.sectionTitle}>Local Notices</Text>
        {barangay.localNotices.map((notice, index) => (
          <View key={notice.id} style={[styles.noticeBlock, index !== barangay.localNotices.length - 1 && styles.noticeBorder]}>
            <Text style={styles.noticeTitle}>{notice.title}</Text>
            <Text style={styles.body}>{notice.summary}</Text>
            <Text style={styles.noticeDate}>{formatDateTime(notice.publishedAt)}</Text>
          </View>
        ))}
      </AppCard>

      <AppButton
        label={preferredBarangayId === barangay.id ? 'Preferred barangay selected' : 'Set as preferred barangay'}
        onPress={() => updateProfile({ preferredBarangayId: barangay.id })}
        variant={preferredBarangayId === barangay.id ? 'secondary' : 'primary'}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(16, 144, 163, 0.12)',
  },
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
  sectionTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: 4,
  },
  statValue: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 18,
  },
  statLabel: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
  },
  metaLabel: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  facilityChip: {
    borderRadius: radius.pill,
    backgroundColor: colors.backgroundStrong,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  facilityChipText: {
    color: colors.text,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.accent,
    marginTop: 6,
  },
  noticeBlock: {
    gap: 4,
    paddingBottom: spacing.sm,
  },
  noticeBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  noticeTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  noticeDate: {
    color: colors.textMuted,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
  },
});
