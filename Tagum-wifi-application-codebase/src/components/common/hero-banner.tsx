import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, typography } from '@/constants/tokens';

export function HeroBanner({
  eyebrow,
  title,
  subtitle,
  gradientColors,
  stats,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  gradientColors: readonly [string, string] | readonly [string, string, string];
  stats: { label: string; value: string; icon: string }[];
}) {
  return (
    <LinearGradient colors={gradientColors} style={styles.banner}>
      <View style={styles.overlayOne} />
      <View style={styles.overlayTwo} />
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <View style={styles.statsRow}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <MaterialCommunityIcons color="#EFF8FF" name={stat.icon as never} size={18} />
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  overlayOne: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 240,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -90,
    right: -40,
  },
  overlayTwo: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 180,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -70,
    left: -40,
  },
  eyebrow: {
    color: 'rgba(245, 250, 255, 0.84)',
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#F9FCFF',
    fontFamily: typography.display,
    fontSize: 28,
    lineHeight: 34,
    maxWidth: 280,
  },
  subtitle: {
    color: 'rgba(248, 251, 255, 0.88)',
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 320,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  statCard: {
    flex: 1,
    borderRadius: radius.md,
    backgroundColor: 'rgba(248, 251, 255, 0.12)',
    padding: spacing.md,
    gap: spacing.xs,
  },
  statValue: {
    color: '#F8FBFF',
    fontFamily: typography.displaySemiBold,
    fontSize: 18,
  },
  statLabel: {
    color: 'rgba(248, 251, 255, 0.8)',
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 16,
  },
});
