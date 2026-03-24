import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/constants/tokens';
import type { NetworkStatus } from '@/types/models';

interface WiFiStatusCardProps {
  status?: NetworkStatus | null;
  onPress?: () => void;
}

export function WiFiStatusCard({ status, onPress }: WiFiStatusCardProps) {
  const connected = status?.supportState === 'supported';
  const Wrapper = onPress ? Pressable : View;
  const connectedBackground = [colors.aquaStart, colors.aquaEnd] as const;

  const content = (
    <>
      <View style={styles.row}>
        <View style={[styles.iconWrap, connected ? styles.iconWrapConnected : styles.iconWrapDisconnected]}>
          <MaterialCommunityIcons
            color={connected ? colors.textInverse : colors.textMuted}
            name={connected ? 'wifi-strength-3' : 'wifi-off'}
            size={20}
          />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, connected ? styles.titleConnected : undefined]}>
            {connected ? 'Tagum WiFi hotspot detected' : 'Not Connected'}
          </Text>
          <Text style={[styles.subtitle, connected ? styles.subtitleConnected : undefined]}>
            {connected
              ? `Signal: ${status?.signalStrength ?? 'strong'} | Ready for voucher login`
              : 'Connect to "Tagum City WiFi" and use a paid voucher plan'}
          </Text>
        </View>
      </View>
    </>
  );

  if (onPress) {
    return (
      <Wrapper onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
        {connected ? (
          <LinearGradient colors={connectedBackground} style={styles.container}>
            {content}
          </LinearGradient>
        ) : (
          <View style={[styles.container, styles.containerDisconnected]}>{content}</View>
        )}
      </Wrapper>
    );
  }

  if (connected) {
    return (
      <LinearGradient colors={connectedBackground} style={styles.container}>
        {content}
      </LinearGradient>
    );
  }

  return <View style={[styles.container, styles.containerDisconnected]}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  containerDisconnected: {
    backgroundColor: colors.backgroundStrong,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapConnected: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  iconWrapDisconnected: {
    backgroundColor: 'rgba(106,122,134,0.12)',
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    lineHeight: 18,
  },
  titleConnected: {
    color: colors.textInverse,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  subtitleConnected: {
    color: 'rgba(255,255,255,0.82)',
  },
  pressed: {
    opacity: 0.96,
  },
});
