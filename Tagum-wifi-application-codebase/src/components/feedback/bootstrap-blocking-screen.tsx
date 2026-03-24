import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/common/app-button';
import { AppCard } from '@/components/common/app-card';
import { Screen } from '@/components/layout/screen';
import { colors, radius, spacing, typography } from '@/constants/tokens';

interface BootstrapBlockingScreenProps {
  mode: 'offline-required' | 'failed';
  missingLabels: string[];
  error: string | null;
  onRetry: () => void;
  retrying?: boolean;
}

export function BootstrapBlockingScreen({
  mode,
  missingLabels,
  error,
  onRetry,
  retrying = false,
}: BootstrapBlockingScreenProps) {
  const isOfflineRequired = mode === 'offline-required';

  return (
    <Screen contentContainerStyle={styles.content} scroll={false}>
      <View style={styles.centered}>
        <View style={[styles.iconWrap, isOfflineRequired ? styles.iconWrapWarning : styles.iconWrapDanger]}>
          <MaterialCommunityIcons
            color={isOfflineRequired ? colors.warning : colors.danger}
            name={isOfflineRequired ? 'cloud-off-outline' : 'database-alert-outline'}
            size={30}
          />
        </View>

        <Text style={styles.title}>
          {isOfflineRequired ? 'Offline setup required' : 'Local data setup failed'}
        </Text>
        <Text style={styles.subtitle}>
          {isOfflineRequired
            ? 'This device does not have the minimum offline dataset yet. Connect to the internet once to finish initial setup.'
            : 'The app could not prepare its minimum local dataset. Retry after checking connectivity.'}
        </Text>

        <AppCard style={styles.card}>
          <Text style={styles.cardTitle}>Missing local data</Text>
          <View style={styles.tagWrap}>
            {missingLabels.map((label) => (
              <View key={label} style={styles.tag}>
                <Text style={styles.tagText}>{label}</Text>
              </View>
            ))}
          </View>

          {error ? (
            <View style={styles.errorRow}>
              <MaterialCommunityIcons color={colors.danger} name="alert-circle-outline" size={16} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.note}>
            Cached content is required before the app can safely open offline. Live voucher purchase and hotspot access
            still require network connectivity.
          </Text>
        </AppCard>

        <View style={styles.actions}>
          <AppButton label="Retry setup" loading={retrying} onPress={onRetry} />
        </View>
      </View>
    </Screen>
  );
}

export function BootstrapLoadingScreen({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Screen contentContainerStyle={styles.content} scroll={false}>
      <View style={styles.centered}>
        <View style={[styles.iconWrap, styles.iconWrapPrimary]}>
          <ActivityIndicator color={colors.primary} size="small" />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{description}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  centered: {
    gap: spacing.lg,
    alignItems: 'center',
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapPrimary: {
    backgroundColor: colors.primarySoft,
  },
  iconWrapWarning: {
    backgroundColor: colors.warningSoft,
  },
  iconWrapDanger: {
    backgroundColor: colors.dangerSoft,
  },
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 24,
    textAlign: 'center',
  },
  subtitle: {
    maxWidth: 360,
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: typography.displaySemiBold,
    fontSize: 16,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tag: {
    borderRadius: radius.pill,
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  tagText: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
  },
  errorRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  note: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 19,
  },
  actions: {
    width: '100%',
    maxWidth: 420,
  },
});
