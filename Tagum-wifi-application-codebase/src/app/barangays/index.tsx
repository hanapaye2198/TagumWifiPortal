import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/common/screen-header';
import { SearchInput } from '@/components/common/search-input';
import { EmptyState } from '@/components/feedback/empty-state';
import { LastUpdatedText } from '@/components/feedback/last-updated';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getBarangays } from '@/services/barangay-service';

export default function BarangaysScreen() {
  const [search, setSearch] = useState('');
  const barangaysQuery = useResourceQuery(['barangays-screen'], getBarangays);
  const barangays = barangaysQuery.data?.data ?? [];

  const filtered = barangays.filter((item) =>
    `${item.name} ${item.summary} ${item.districtLabel}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const pilotBarangays = filtered.filter((item) => item.isPilot);
  const otherBarangays = filtered.filter((item) => !item.isPilot);

  return (
    <Screen
      refreshControl={<RefreshControl onRefresh={() => barangaysQuery.refresh()} refreshing={barangaysQuery.isRefetching} />}
    >
      <ScreenHeader onBack={() => router.back()} subtitle="Local notices, services, and community profiles" title="Barangays" />

      <SearchInput onChangeText={setSearch} placeholder="Search barangay..." value={search} />

      {barangaysQuery.isLoading && !barangaysQuery.data ? (
        <>
          <LoadingCard />
          <LoadingCard />
          <LoadingCard />
        </>
      ) : (
        <>
          {pilotBarangays.length ? (
            <View style={styles.section}>
              <View style={styles.sectionLabelRow}>
                <MaterialCommunityIcons color={colors.primary} name="wifi-strength-3" size={15} />
                <Text style={styles.sectionLabel}>Pilot Barangays (WiFi Active)</Text>
              </View>

              <View style={styles.stack}>
                {pilotBarangays.map((barangay) => (
                  <Pressable
                    key={barangay.id}
                    onPress={() => router.push({ pathname: '/barangays/[id]', params: { id: barangay.id } })}
                    style={({ pressed }) => [styles.pilotCard, pressed && styles.pressed]}
                  >
                    <View style={styles.cardCopy}>
                      <Text style={styles.cardTitle}>{barangay.name}</Text>
                      <Text style={styles.cardMeta}>
                        Pop. {barangay.population.toLocaleString()} | {barangay.districtLabel}
                      </Text>
                    </View>
                    <MaterialCommunityIcons color={colors.primary} name="chevron-right" size={20} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {otherBarangays.length ? (
            <View style={styles.section}>
              <Text style={styles.subtleSectionLabel}>Other Barangays</Text>

              <View style={styles.stack}>
                {otherBarangays.map((barangay) => (
                  <Pressable
                    key={barangay.id}
                    onPress={() => router.push({ pathname: '/barangays/[id]', params: { id: barangay.id } })}
                    style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                  >
                    <View style={styles.cardCopy}>
                      <Text style={styles.cardTitle}>{barangay.name}</Text>
                      <Text style={styles.cardMeta}>Pop. {barangay.population.toLocaleString()}</Text>
                    </View>
                    <MaterialCommunityIcons color={colors.textMuted} name="chevron-right" size={20} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {!filtered.length ? (
            <EmptyState message="Try another barangay name or keyword." title="No barangays match your search" />
          ) : null}
        </>
      )}

      <LastUpdatedText lastUpdated={barangaysQuery.data?.lastUpdated} source={barangaysQuery.data?.source} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionLabel: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  subtleSectionLabel: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  stack: {
    gap: spacing.sm,
  },
  pilotCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(16, 144, 163, 0.12)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cardCopy: {
    flex: 1,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  cardMeta: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
});
