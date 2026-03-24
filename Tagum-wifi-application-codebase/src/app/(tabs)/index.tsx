import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Image,
  ImageBackground,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertBanner } from '@/components/common/alert-banner';
import { AnnouncementCard } from '@/components/common/announcement-card';
import { AppCard } from '@/components/common/app-card';
import { AppButton } from '@/components/common/app-button';
import { ListCard } from '@/components/common/list-card';
import { QuickActionCard } from '@/components/common/quick-action-card';
import { SectionHeader } from '@/components/common/section-header';
import { WiFiStatusCard } from '@/components/common/wifi-status-card';
import { LoadingCard } from '@/components/feedback/loading-card';
import { Screen } from '@/components/layout/screen';
import { appBrand } from '@/constants/branding';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { useResourceQuery } from '@/hooks/use-resource-query';
import { formatDateTime, getGreeting } from '@/lib/date';
import { createSimulatedTagumWifiQrPayload } from '@/lib/wifi-qr';
import { getAnnouncements } from '@/services/announcement-service';
import { getBarangays } from '@/services/barangay-service';
import { getEmergencyAlerts } from '@/services/emergency-service';
import { getNetworkStatus } from '@/services/network-service';
import { getNewsArticles } from '@/services/news-service';
import { usePortalStore } from '@/stores/use-portal-store';

const quickActions = [
  { icon: 'newspaper-variant-outline', label: 'News', color: colors.primary, path: '/news/index' as const },
  { icon: 'apps-box', label: 'Services', color: colors.accent, path: '/services' as const },
  { icon: 'book-open-outline', label: 'Directory', color: colors.civicBlue, path: '/directory' as const },
  { icon: 'shield-alert-outline', label: 'Emergency', color: colors.danger, path: '/emergency' as const },
  { icon: 'map-marker-radius-outline', label: 'Barangays', color: colors.civicGreen, path: '/barangays' as const },
  { icon: 'palm-tree', label: 'Tourism', color: colors.civicAmber, path: '/tourism' as const },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width: viewportWidth } = useWindowDimensions();
  const profile = usePortalStore((state) => state.profile);
  const lastScannedWifiQr = usePortalStore((state) => state.lastScannedWifiQr);
  const setLastScannedWifiQr = usePortalStore((state) => state.setLastScannedWifiQr);
  const networkMode = usePortalStore((state) => state.networkPreviewMode);
  const announcementsQuery = useResourceQuery(['announcements-home'], getAnnouncements);
  const newsQuery = useResourceQuery(['news-home'], getNewsArticles);
  const alertsQuery = useResourceQuery(['alerts-home'], getEmergencyAlerts);
  const barangaysQuery = useResourceQuery(['barangays-home'], getBarangays);
  const networkQuery = useQuery({
    queryKey: ['network-status-home', networkMode],
    queryFn: () => getNetworkStatus(networkMode),
  });

  const allAnnouncements = announcementsQuery.data?.data ?? [];
  const activeAlerts = alertsQuery.data?.data.filter((item) => item.status === 'active' && item.severity !== 'info') ?? [];
  const pinnedAnnouncements = allAnnouncements.filter((item) => item.isPinned);
  const featuredAnnouncements = (pinnedAnnouncements.length ? pinnedAnnouncements : allAnnouncements).slice(0, 3);
  const latestNews = (newsQuery.data?.data ?? []).slice(0, 3);
  const pilotBarangay = barangaysQuery.data?.data.find((item) => item.id === 'magugpo-east');
  const networkStatus = networkQuery.data?.data;
  const firstName = profile.fullName.split(' ')[0];
  const hasPortalRegistration = Boolean(profile.mobileNumber && profile.portalUserId);
  const activeVoucher = profile.activeVoucher;
  const quickActionColumns = viewportWidth < 340 ? 2 : 3;
  const quickActionGap = spacing.sm;
  const quickActionContainerWidth = viewportWidth - spacing.md * 2;
  const quickActionCardWidth =
    (quickActionContainerWidth - quickActionGap * (quickActionColumns - 1)) / quickActionColumns;

  async function refreshAll() {
    await Promise.all([
      announcementsQuery.refresh(),
      newsQuery.refresh(),
      alertsQuery.refresh(),
      barangaysQuery.refresh(),
      networkQuery.refetch(),
    ]);
  }

  function handleSimulatedScan() {
    setLastScannedWifiQr(createSimulatedTagumWifiQrPayload());
    router.push('/wifi-status');
  }

  return (
    <>
      <StatusBar style="light" />
      <Screen
        contentContainerStyle={[styles.screenContent, { paddingBottom: insets.bottom + 96 }]}
        refreshControl={
          <RefreshControl
            onRefresh={refreshAll}
            refreshing={announcementsQuery.isRefetching || newsQuery.isRefetching || alertsQuery.isRefetching}
          />
        }
      >
        <ImageBackground source={appBrand.heroImage} style={styles.heroImage}>
          <LinearGradient colors={['rgba(22,37,49,0.4)', 'rgba(22,37,49,0.72)']} style={styles.heroOverlay}>
            <View style={[styles.heroInner, { paddingTop: insets.top + spacing.md }]}>
              <View style={styles.brandRow}>
                <View style={styles.logoWrap}>
                  <Image source={appBrand.logoImage} style={styles.logo} />
                </View>
                <View>
                  <Text style={styles.greeting}>
                    {getGreeting()}, {firstName}!
                  </Text>
                  <Text style={styles.heroTitle}>City of Palms WiFi Portal</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>

        <View style={styles.body}>
          <WiFiStatusCard onPress={() => router.push('/wifi-status')} status={networkStatus} />

          {activeAlerts.map((alert) => (
            <AlertBanner key={alert.id} alert={alert} onPress={() => router.push('/emergency')} />
          ))}

          <AppCard style={styles.qrCard}>
            <View style={styles.qrHeaderRow}>
              <View style={styles.qrIconWrap}>
                <MaterialCommunityIcons color={colors.primary} name="qrcode-scan" size={18} />
              </View>
              <View style={styles.qrCopy}>
                <Text style={styles.qrTitle}>Scan QR Code to Connect</Text>
                <Text style={styles.qrDescription}>
                  Scan the official Tagum WiFi QR code or join Tagum City WiFi directly from your device settings, then create your account and buy a voucher plan online.
                </Text>
              </View>
            </View>

            {lastScannedWifiQr ? (
              <View style={[styles.qrStatusPill, lastScannedWifiQr.isTagumOfficial ? styles.qrStatusPillReady : styles.qrStatusPillWarning]}>
                <Text style={[styles.qrStatusText, lastScannedWifiQr.isTagumOfficial ? styles.qrStatusTextReady : styles.qrStatusTextWarning]}>
                  {activeVoucher
                    ? `Voucher ready: ${activeVoucher.planName}`
                    : hasPortalRegistration
                      ? 'WiFi account ready for voucher checkout'
                      : lastScannedWifiQr.accessMethod === 'direct'
                        ? 'Official hotspot joined directly'
                      : lastScannedWifiQr.isTagumOfficial
                        ? 'Official Tagum WiFi QR scanned'
                        : 'Unsupported QR scanned'}
                </Text>
              </View>
            ) : null}

            {activeVoucher ? (
              <Text style={styles.qrVoucherHint}>{`Voucher code: ${activeVoucher.voucherCode}`}</Text>
            ) : null}

            <View style={styles.qrActions}>
              <AppButton
                icon="qrcode-scan"
                label={lastScannedWifiQr?.accessMethod === 'direct' ? 'Scan WiFi QR instead' : lastScannedWifiQr ? 'Scan Again' : 'Scan WiFi QR'}
                onPress={handleSimulatedScan}
              />
              <AppButton
                label={activeVoucher ? 'View Voucher' : hasPortalRegistration ? 'Buy Voucher' : 'Open WiFi Access'}
                onPress={() => router.push('/wifi-status')}
                variant="secondary"
              />
            </View>
          </AppCard>

          <View>
            <SectionHeader title="Quick Actions" />
            <View style={styles.quickGrid}>
              {quickActions.map((action) => (
                <QuickActionCard
                  color={action.color}
                  icon={action.icon}
                  key={action.path}
                  label={action.label}
                  onPress={() => router.push(action.path)}
                  width={quickActionCardWidth}
                />
              ))}
            </View>
          </View>

          <View>
            <SectionHeader
              actionLabel="See all"
              onPressAction={() => router.push('/announcements')}
              subtitle="Official notices and service advisories from city offices."
              title="Announcements"
            />
            {announcementsQuery.isLoading && !announcementsQuery.data ? (
              <View style={styles.stack}>
                <LoadingCard />
                <LoadingCard />
              </View>
            ) : featuredAnnouncements.length ? (
              <View style={styles.stack}>
                {featuredAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    announcement={announcement}
                    key={announcement.id}
                    onPress={() => router.push({ pathname: '/announcements/[id]', params: { id: announcement.id } })}
                    variant="featured"
                  />
                ))}
              </View>
            ) : (
              <AppCard style={styles.emptyFeedCard}>
                <Text style={styles.emptyFeedText}>
                  Announcements will appear here after the app syncs with the public server feed.
                </Text>
              </AppCard>
            )}
          </View>

          <View>
            <SectionHeader
              actionLabel="See all"
              onPressAction={() => router.push('/news/index')}
              subtitle="Approved public stories published from the city news feed."
              title="Latest News"
            />
            {newsQuery.isLoading && !newsQuery.data ? (
              <View style={styles.stack}>
                <LoadingCard />
                <LoadingCard />
              </View>
            ) : latestNews.length ? (
              <View style={styles.stackCompact}>
                {latestNews.map((article) => (
                  <ListCard
                    accentColor={colors.primary}
                    icon="newspaper-variant-outline"
                    key={article.id}
                    meta={`${formatDateTime(article.publishedAt)} · ${article.source}`}
                    onPress={() => router.push({ pathname: '/news/[id]', params: { id: article.id } })}
                    subtitle={article.summary}
                    title={article.title}
                  />
                ))}
              </View>
            ) : (
              <AppCard style={styles.emptyFeedCard}>
                <Text style={styles.emptyFeedText}>
                  Approved news stories will appear here once they are published from the admin moderation queue.
                </Text>
              </AppCard>
            )}
          </View>

          {pilotBarangay ? (
            <View>
              <SectionHeader title="Pilot Barangay" />
              <Pressable
                onPress={() => router.push({ pathname: '/barangays/[id]', params: { id: pilotBarangay.id } })}
                style={({ pressed }) => [styles.pilotCard, pressed && styles.pressed]}
              >
                <LinearGradient colors={['rgba(16, 144, 163, 0.08)', 'rgba(49, 170, 138, 0.05)']} style={styles.pilotGradient}>
                  <View style={styles.pilotRow}>
                    <View style={styles.pilotCopy}>
                      <View style={styles.pilotBadge}>
                        <Text style={styles.pilotBadgeText}>Pilot Area</Text>
                      </View>
                      <Text style={styles.pilotTitle}>{pilotBarangay.name}</Text>
                      <Text numberOfLines={2} style={styles.pilotText}>{pilotBarangay.summary}</Text>
                    </View>
                    <MaterialCommunityIcons color={colors.primary} name="chevron-right" size={20} />
                  </View>
                </LinearGradient>
              </Pressable>
            </View>
          ) : null}

          <LinearGradient colors={[colors.heroStart, colors.heroEnd]} style={styles.smartCityCard}>
            <Text style={styles.smartCityTitle}>City of Palms</Text>
            <Text style={styles.smartCityText}>
              Tagum&apos;s City of Palms network combines hotspot access, online voucher sales, and official city services in one mobile experience.
            </Text>
            <Pressable onPress={() => router.push('/wifi-status')} style={({ pressed }) => [styles.smartCityButton, pressed && styles.buttonPressed]}>
              <Text style={styles.smartCityButtonText}>Open WiFi Access</Text>
            </Pressable>
          </LinearGradient>
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    paddingTop: 0,
    paddingHorizontal: 0,
    gap: 0,
  },
  heroImage: {
    height: 192,
    overflow: 'hidden',
  },
  heroOverlay: {
    flex: 1,
  },
  heroInner: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 32,
    height: 32,
  },
  greeting: {
    color: 'rgba(255,255,255,0.82)',
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
  heroTitle: {
    color: colors.textInverse,
    fontFamily: typography.display,
    fontSize: 18,
  },
  body: {
    paddingHorizontal: spacing.md,
    marginTop: -16,
    gap: spacing.lg,
  },
  qrCard: {
    gap: spacing.sm,
  },
  qrHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  qrIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCopy: {
    flex: 1,
    gap: 4,
  },
  qrTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 14,
  },
  qrDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  qrStatusPill: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  qrStatusPillReady: {
    backgroundColor: colors.successSoft,
  },
  qrStatusPillWarning: {
    backgroundColor: colors.warningSoft,
  },
  qrStatusText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
  },
  qrStatusTextReady: {
    color: colors.success,
  },
  qrStatusTextWarning: {
    color: colors.warning,
  },
  qrActions: {
    gap: spacing.sm,
  },
  qrVoucherHint: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stack: {
    gap: spacing.sm,
  },
  stackCompact: {
    gap: spacing.xs,
  },
  emptyFeedCard: {
    paddingVertical: spacing.md,
  },
  emptyFeedText: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  pilotCard: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(16, 144, 163, 0.1)',
  },
  pilotGradient: {
    padding: spacing.md,
  },
  pilotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  pilotCopy: {
    flex: 1,
  },
  pilotBadge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(16, 144, 163, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    marginBottom: spacing.sm,
  },
  pilotBadgeText: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
  },
  pilotTitle: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 16,
  },
  pilotText: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  smartCityCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  smartCityTitle: {
    color: colors.textInverse,
    fontFamily: typography.displayBold,
    fontSize: 16,
  },
  smartCityText: {
    color: 'rgba(255,255,255,0.82)',
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 4,
  },
  smartCityButton: {
    marginTop: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: radius.md,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  smartCityButtonText: {
    color: colors.textInverse,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  buttonPressed: {
    opacity: 0.9,
  },
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
});
