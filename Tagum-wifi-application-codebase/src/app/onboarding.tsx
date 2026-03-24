import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/common/app-button';
import { Screen } from '@/components/layout/screen';
import { appBrand } from '@/constants/branding';
import { colors, radius, shadows, spacing, typography } from '@/constants/tokens';
import { usePortalStore } from '@/stores/use-portal-store';

const slides = [
  {
    icon: 'wifi-strength-3',
    eyebrow: 'Official City WiFi',
    title: 'Welcome to City of Palms WiFi',
    description:
      'Connect to the city-wide hotspot, choose a voucher plan online, and access the official city portal for trusted information and services.',
    bullets: ['QR-based hotspot access', 'Online voucher plans'],
  },
  {
    icon: 'bullhorn-outline',
    eyebrow: 'Announcements',
    title: 'Stay informed',
    description:
      'Get city announcements, emergency alerts, disaster advisories, and updates from across Tagum in one official mobile experience.',
    bullets: ['Emergency notices', 'Barangay updates'],
  },
  {
    icon: 'map-marker-radius-outline',
    eyebrow: 'Services',
    title: 'Discover city services',
    description:
      'Browse healthcare, education, social welfare, tourism, directory contacts, and barangay-specific information directly from the portal.',
    bullets: ['Directory access', 'Service guidance'],
  },
  {
    icon: 'shield-check-outline',
    eyebrow: 'Safe Access',
    title: 'Safe and official',
    description:
      'This app supports managed hotspot access, voucher-based login, and official city content. It is not an unrestricted free public WiFi service.',
    bullets: ['Voucher-based hotspot', 'Official city portal'],
  },
] as const;

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { height: viewportHeight } = useWindowDimensions();
  const router = useRouter();
  const completeOnboarding = usePortalStore((state) => state.completeOnboarding);
  const [stepIndex, setStepIndex] = useState(0);
  const slide = slides[stepIndex];
  const isLast = stepIndex === slides.length - 1;
  const compactLayout = viewportHeight < 760;
  const heroHeight = Math.max(compactLayout ? 260 : 320, Math.min(viewportHeight * 0.42, 400));

  function handleNext() {
    if (isLast) {
      completeOnboarding();
      router.replace('/');
      return;
    }

    setStepIndex((current) => current + 1);
  }

  function handleSkip() {
    completeOnboarding();
    router.replace('/');
  }

  return (
    <>
      <StatusBar style="light" />
      <Screen
        contentContainerStyle={[styles.screenContent, { paddingBottom: insets.bottom + spacing.xl }]}
        style={styles.screen}
      >
        <ImageBackground source={appBrand.heroImage} style={[styles.heroImage, { height: heroHeight }]}>
          <LinearGradient
            colors={['rgba(8,20,30,0.18)', 'rgba(8,20,30,0.48)', 'rgba(8,20,30,0.82)']}
            style={styles.heroOverlay}
          >
            <View
              style={[
                styles.heroTop,
                {
                  paddingTop: insets.top + (compactLayout ? spacing.sm : spacing.md),
                  paddingBottom: compactLayout ? spacing.xl : spacing.xxxl,
                },
              ]}
            >
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>Official City Portal</Text>
              </View>

              <View style={[styles.brandPanel, compactLayout && styles.brandPanelCompact]}>
                <View style={[styles.logoShell, compactLayout && styles.logoShellCompact]}>
                  <Image source={appBrand.logoImage} style={[styles.logo, compactLayout && styles.logoCompact]} />
                </View>
                <View style={styles.brandCopy}>
                  <Text style={styles.cityLabel}>City of Palms</Text>
                  <Text style={[styles.portalLabel, compactLayout && styles.portalLabelCompact]}>Tagum WiFi Portal</Text>
                  <Text style={[styles.brandTagline, compactLayout && styles.brandTaglineCompact]}>{appBrand.tagline}</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>

        <View style={[styles.sheet, compactLayout && styles.sheetCompact]}>
          <View style={[styles.contentCard, compactLayout && styles.contentCardCompact]}>
            <View style={styles.slideHeader}>
              <LinearGradient colors={[colors.heroStart, colors.heroEnd]} style={[styles.iconPanel, compactLayout && styles.iconPanelCompact]}>
                <MaterialCommunityIcons color={colors.textInverse} name={slide.icon as never} size={28} />
              </LinearGradient>

              <View style={styles.slideMeta}>
                <Text style={styles.eyebrow}>Step {stepIndex + 1} of {slides.length}</Text>
                <Text style={styles.eyebrowLabel}>{slide.eyebrow}</Text>
              </View>
            </View>

            <Text key={`title-${stepIndex}`} style={[styles.title, compactLayout && styles.titleCompact]}>
              {slide.title}
            </Text>
            <Text key={`desc-${stepIndex}`} style={[styles.description, compactLayout && styles.descriptionCompact]}>
              {slide.description}
            </Text>

            <View style={styles.bulletRow}>
              {slide.bullets.map((item) => (
                <View key={item} style={styles.bulletChip}>
                  <Text style={styles.bulletChipText}>{item}</Text>
                </View>
              ))}
            </View>

            <View style={styles.progressRow}>
              {slides.map((item, index) => (
                <View key={item.title} style={[styles.progressDot, index === stepIndex && styles.progressDotActive]} />
              ))}
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          {!isLast ? (
            <Pressable onPress={handleSkip} style={styles.skipButton}>
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          ) : null}
          <View style={styles.primaryAction}>
            <AppButton icon="arrow-right" label={isLast ? 'Get Started' : 'Next'} onPress={handleNext} />
          </View>
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  screenContent: {
    paddingTop: 0,
    paddingHorizontal: 0,
    gap: 0,
  },
  heroImage: {
    minHeight: 260,
  },
  heroOverlay: {
    flex: 1,
  },
  heroTop: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
    paddingBottom: spacing.xxxl,
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  heroPillText: {
    color: colors.textInverse,
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
  },
  brandPanel: {
    alignItems: 'center',
    gap: spacing.md,
  },
  brandPanelCompact: {
    gap: spacing.sm,
  },
  logoShell: {
    width: 116,
    height: 116,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    ...shadows.floating,
  },
  logoShellCompact: {
    width: 92,
    height: 92,
    borderRadius: 28,
  },
  logo: {
    width: 84,
    height: 84,
  },
  logoCompact: {
    width: 68,
    height: 68,
  },
  brandCopy: {
    alignItems: 'center',
    gap: 4,
    maxWidth: 320,
  },
  cityLabel: {
    color: 'rgba(255,255,255,0.82)',
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  portalLabel: {
    color: colors.textInverse,
    fontFamily: typography.display,
    fontSize: 28,
    textAlign: 'center',
    lineHeight: 34,
  },
  portalLabelCompact: {
    fontSize: 24,
    lineHeight: 30,
  },
  brandTagline: {
    color: 'rgba(255,255,255,0.76)',
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  brandTaglineCompact: {
    maxWidth: 280,
  },
  sheet: {
    marginTop: -32,
    paddingHorizontal: spacing.xl,
  },
  sheetCompact: {
    marginTop: -24,
    paddingHorizontal: spacing.lg,
  },
  contentCard: {
    backgroundColor: colors.surface,
    borderRadius: 32,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.floating,
  },
  contentCardCompact: {
    borderRadius: 28,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  slideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  iconPanel: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPanelCompact: {
    width: 58,
    height: 58,
    borderRadius: 18,
  },
  slideMeta: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  eyebrowLabel: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
  },
  title: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 30,
    lineHeight: 36,
    marginBottom: spacing.sm,
  },
  titleCompact: {
    fontSize: 24,
    lineHeight: 30,
  },
  description: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 22,
  },
  descriptionCompact: {
    lineHeight: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  bulletChip: {
    backgroundColor: colors.secondary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  bulletChipText: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  progressRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xxl,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.border,
  },
  progressDotActive: {
    width: 28,
    backgroundColor: colors.primary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  skipButton: {
    paddingVertical: 12,
    paddingRight: spacing.sm,
  },
  skipText: {
    color: colors.textMuted,
    fontFamily: typography.bodyMedium,
    fontSize: 14,
  },
  primaryAction: {
    flex: 1,
  },
});
