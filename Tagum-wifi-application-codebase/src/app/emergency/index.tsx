import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { AlertBanner } from '@/components/common/alert-banner';
import { AppCard } from '@/components/common/app-card';
import { ScreenHeader } from '@/components/common/screen-header';
import { SectionHeader } from '@/components/common/section-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { LastUpdatedText } from '@/components/feedback/last-updated';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { formatDateTime } from '@/lib/date';
import { getOfficeContacts } from '@/services/directory-service';
import { getEmergencyAlerts, getEmergencyGuides } from '@/services/emergency-service';
import { useResourceQuery } from '@/hooks/use-resource-query';

function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, '');
}

export default function EmergencyScreen() {
  const alertsQuery = useResourceQuery(['emergency-alerts'], getEmergencyAlerts);
  const guidesQuery = useResourceQuery(['emergency-guides'], getEmergencyGuides);
  const officesQuery = useResourceQuery(['emergency-offices'], getOfficeContacts);

  const alerts = alertsQuery.data?.data ?? [];
  const offices = officesQuery.data?.data ?? [];
  const activeAlerts = alerts.filter((item) => item.status === 'active');
  const emergencyContacts = Array.from(
    new Map(
      activeAlerts
        .flatMap((alert) => alert.hotlineIds)
        .map((id) => {
          const office = offices.find((item) => item.id === id) ?? null;
          return office ? [office.id, office] : null;
        })
        .filter(Boolean) as [string, (typeof offices)[number]][]
    ).values()
  );
  const preparednessSteps = (guidesQuery.data?.data ?? []).flatMap((guide) => guide.steps).slice(0, 5);

  async function refreshAll() {
    await Promise.all([alertsQuery.refresh(), guidesQuery.refresh(), officesQuery.refresh()]);
  }

  return (
    <Screen refreshControl={<RefreshControl onRefresh={refreshAll} refreshing={alertsQuery.isRefetching || guidesQuery.isRefetching} />}>
      <ScreenHeader onBack={() => router.back()} subtitle="Hotlines, advisories, and response guidance" title="Emergency & Alerts" />

      {activeAlerts.length ? (
        <View style={styles.section}>
          <SectionHeader title="Active Alerts" />
          <View style={styles.stack}>
            {activeAlerts.map((alert) => (
              <View key={alert.id} style={styles.stack}>
                <AlertBanner alert={alert} />
                {alert.advisory.length ? (
                  <AppCard style={styles.noticeCard}>
                    <Text style={styles.noticeTitle}>What to do</Text>
                    <Text style={styles.noticeBody}>{alert.advisory[0]}</Text>
                  </AppCard>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader title="Emergency Hotlines" />
        {officesQuery.isLoading && !officesQuery.data ? (
          <>
            <LoadingCard />
            <LoadingCard />
          </>
        ) : emergencyContacts.length ? (
          <View style={styles.stack}>
            {emergencyContacts.map((office) => (
              <Pressable
                key={office.id}
                onPress={() => router.push({ pathname: '/directory/[id]', params: { id: office.id } })}
                style={({ pressed }) => [styles.hotlineCard, pressed && styles.pressed]}
              >
                <View style={styles.hotlineCopy}>
                  <Text style={styles.hotlineTitle}>{office.name}</Text>
                  <Text style={styles.hotlineDepartment}>{office.category.replace('-', ' ')}</Text>
                  <Text style={styles.hotlineNumber}>{office.phone}</Text>
                </View>
                <Pressable
                  accessibilityLabel={`Call ${office.name}`}
                  onPress={() => Linking.openURL(`tel:${normalizePhone(office.phone)}`)}
                  style={({ pressed }) => [styles.callButton, pressed && styles.callButtonPressed]}
                >
                  <MaterialCommunityIcons color={colors.textInverse} name="phone-outline" size={18} />
                </Pressable>
              </Pressable>
            ))}
          </View>
        ) : (
          <EmptyState message="Hotlines will be pinned here when an active advisory is available." title="No active hotlines" />
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Disaster Preparedness" />
        {guidesQuery.isLoading && !guidesQuery.data ? (
          <>
            <LoadingCard />
            <LoadingCard />
          </>
        ) : preparednessSteps.length ? (
          <View style={styles.stack}>
            {preparednessSteps.map((tip, index) => (
              <View key={`${index}-${tip}`} style={styles.tipCard}>
                <Text style={styles.tipNumber}>{index + 1}</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        ) : (
          <EmptyState message="Preparedness guidance will appear here when content is available." title="No guidance cards" />
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Advisory Feed" />
        {alertsQuery.isLoading && !alertsQuery.data ? (
          <>
            <LoadingCard />
            <LoadingCard />
          </>
        ) : alerts.length ? (
          <View style={styles.stack}>
            {alerts.map((alert) => (
              <View key={alert.id} style={styles.feedCard}>
                <View style={styles.feedTopRow}>
                  <Text
                    style={[
                      styles.feedSeverity,
                      {
                        color:
                          alert.severity === 'critical'
                            ? colors.danger
                            : alert.severity === 'watch'
                              ? '#8A5B09'
                              : colors.primary,
                      },
                    ]}
                  >
                    {alert.severity.toUpperCase()}
                  </Text>
                  <Text style={styles.feedDate}>{formatDateTime(alert.publishedAt)}</Text>
                </View>
                <Text style={styles.feedTitle}>{alert.title}</Text>
                <Text style={styles.feedSummary}>{alert.summary}</Text>
              </View>
            ))}
          </View>
        ) : (
          <EmptyState message="Recent advisories will appear here once connected." title="No advisories available" />
        )}
      </View>

      <LastUpdatedText lastUpdated={alertsQuery.data?.lastUpdated} source={alertsQuery.data?.source} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  stack: {
    gap: spacing.sm,
  },
  noticeCard: {
    paddingTop: 12,
    paddingBottom: 12,
  },
  noticeTitle: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  noticeBody: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  hotlineCard: {
    borderRadius: radius.lg,
    backgroundColor: 'rgba(226, 84, 84, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(226, 84, 84, 0.15)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  hotlineCopy: {
    flex: 1,
  },
  hotlineTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  hotlineDepartment: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    marginTop: 2,
  },
  hotlineNumber: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    marginTop: 6,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callButtonPressed: {
    opacity: 0.92,
  },
  tipCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  tipNumber: {
    color: colors.primary,
    fontFamily: typography.displayBold,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 1,
  },
  tipText: {
    flex: 1,
    color: colors.text,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  feedCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: spacing.xs,
  },
  feedTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  feedSeverity: {
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  feedDate: {
    color: colors.textMuted,
    fontFamily: typography.bodyMedium,
    fontSize: 11,
  },
  feedTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
    lineHeight: 20,
  },
  feedSummary: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
});
