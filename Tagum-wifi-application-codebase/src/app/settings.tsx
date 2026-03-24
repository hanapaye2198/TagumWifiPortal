import { router } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { AppCard } from '@/components/common/app-card';
import { Screen } from '@/components/layout/screen';
import { colors, spacing, typography } from '@/constants/tokens';
import { usePortalStore } from '@/stores/use-portal-store';

export default function SettingsScreen() {
  const resetPreferences = usePortalStore((state) => state.resetPreferences);

  function handleReset() {
    resetPreferences();
    Alert.alert('Preferences reset', 'Local onboarding, bookmarks, and demo settings were reset.');
    router.replace('/onboarding');
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>
          Local MVP settings, extension notes, and development handoff reminders.
        </Text>
      </View>

      <AppCard>
        <Text style={styles.cardTitle}>Future backend integration</Text>
        <Text style={styles.body}>
          Laravel now exposes the mobile hotspot, voucher, and core content APIs. Remaining work is deeper content management, authentication, push notifications, and replacing static compatibility content with admin-managed data.
        </Text>
      </AppCard>

      <AppCard>
        <Text style={styles.cardTitle}>Captive portal and WiFi detection</Text>
        <Text style={styles.body}>
          QR onboarding, hotspot account setup, payment initiation, voucher plan loading, and voucher lookup are backend-wired. Native WiFi join behavior, captive portal confirmation, and final hotspot login still depend on device OS behavior and future platform-specific work.
        </Text>
      </AppCard>

      <AppCard>
        <Text style={styles.cardTitle}>Current MVP assumptions</Text>
        {[
          'Announcements, directory entries, tourism places, services, barangays, and emergency feeds can load from Laravel when the API base URL is configured.',
          'AsyncStorage keeps user preferences and cached resource snapshots available across sessions.',
          'WiFi status is transport-aware in auto mode and fully previewable in demo mode.',
          'QR scanning validates standard WiFi QR payloads, but actual system-level WiFi join and hotspot login behavior still depend on native OS behavior and backend support.',
        ].map((item) => (
          <View key={item} style={styles.bulletRow}>
            <View style={styles.bullet} />
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
      </AppCard>

      <View style={styles.actions}>
        <AppButton label="Reset local app state" onPress={handleReset} variant="danger" />
        <AppButton label="Open WiFi status" onPress={() => router.push('/wifi-status')} variant="secondary" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 28,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: typography.displaySemiBold,
    fontSize: 18,
  },
  body: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  bullet: {
    width: 8,
    height: 8,
    marginTop: 7,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  actions: {
    gap: spacing.sm,
  },
});
