import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { SearchInput } from '@/components/common/search-input';
import { SectionHeader } from '@/components/common/section-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, shadows, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { getOfficeContacts } from '@/services/directory-service';

export default function DirectoryScreen() {
  const [search, setSearch] = useState('');
  const officesQuery = useResourceQuery(['offices-tab'], getOfficeContacts);

  const filtered = (officesQuery.data?.data ?? []).filter((item) => {
    return (
      item.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      item.category.toLowerCase().includes(search.trim().toLowerCase())
    );
  });

  const emergency = filtered.filter((item) => item.isEmergency);
  const offices = filtered.filter((item) => !item.isEmergency);

  return (
    <Screen
      refreshControl={<RefreshControl onRefresh={() => officesQuery.refresh()} refreshing={officesQuery.isRefetching} />}
    >
      <Text style={styles.title}>Directory</Text>

      <SearchInput onChangeText={setSearch} placeholder="Search offices or contacts..." value={search} />

      {officesQuery.isLoading && !officesQuery.data ? (
        <View style={styles.stack}>
          <LoadingCard />
          <LoadingCard />
        </View>
      ) : (
        <>
          {emergency.length ? (
            <View>
              <SectionHeader title="Emergency Contacts" />
              <View style={styles.stackCompact}>
                {emergency.map((office) => (
                  <Pressable
                    key={office.id}
                    onPress={() => router.push({ pathname: '/directory/[id]', params: { id: office.id } })}
                    style={({ pressed }) => [styles.emergencyCard, pressed && styles.pressed]}
                  >
                    <View style={styles.emergencyHeader}>
                      <View style={styles.emergencyCopy}>
                        <Text style={styles.emergencyTitle}>{office.name}</Text>
                        <Text style={styles.emergencySubtitle}>{office.category.replace('-', ' ')}</Text>
                      </View>
                      <View style={styles.callButton}>
                        <MaterialCommunityIcons color={colors.textInverse} name="phone-outline" size={16} />
                      </View>
                    </View>
                    <Text style={styles.emergencyPhone}>{office.phone}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {offices.length ? (
            <View>
              <SectionHeader title="Government Offices" />
              <View style={styles.stackCompact}>
                {offices.map((office) => (
                  <Pressable
                    key={office.id}
                    onPress={() => router.push({ pathname: '/directory/[id]', params: { id: office.id } })}
                    style={({ pressed }) => [styles.officeCard, pressed && styles.pressed]}
                  >
                    <Text style={styles.officeTitle}>{office.name}</Text>
                    <Text style={styles.officeDescription}>{office.description}</Text>
                    <View style={styles.officeMetaRow}>
                      <View style={styles.inlineMeta}>
                        <MaterialCommunityIcons color={colors.textMuted} name="phone-outline" size={12} />
                        <Text style={styles.officeMeta}>{office.phone}</Text>
                      </View>
                      <View style={styles.inlineMeta}>
                        <MaterialCommunityIcons color={colors.textMuted} name="clock-outline" size={12} />
                        <Text style={styles.officeMeta}>{office.officeHours}</Text>
                      </View>
                    </View>
                    {office.email ? (
                      <View style={styles.inlineMeta}>
                        <MaterialCommunityIcons color={colors.primary} name="email-outline" size={12} />
                        <Text style={styles.officeEmail}>{office.email}</Text>
                      </View>
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {!filtered.length ? <EmptyState message="No contacts found." title="No contacts found" /> : null}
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
  stack: {
    gap: spacing.sm,
  },
  stackCompact: {
    gap: spacing.xs,
  },
  emergencyCard: {
    borderRadius: 16,
    backgroundColor: 'rgba(226,84,84,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(226,84,84,0.15)',
    padding: 14,
  },
  emergencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  emergencyCopy: {
    flex: 1,
  },
  emergencyTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  emergencySubtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    marginTop: 2,
  },
  emergencyPhone: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    marginTop: spacing.sm,
  },
  callButton: {
    backgroundColor: colors.danger,
    borderRadius: 12,
    padding: 8,
  },
  officeCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: spacing.xs,
    ...shadows.card,
  },
  officeTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  officeDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 17,
  },
  officeMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: 2,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  officeMeta: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
  },
  officeEmail: {
    color: colors.primary,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
});
