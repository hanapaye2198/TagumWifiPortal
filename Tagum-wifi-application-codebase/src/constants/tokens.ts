import { DefaultTheme, type Theme } from '@react-navigation/native';
import { Platform } from 'react-native';

function fontStack(fontName: string) {
  if (Platform.OS === 'web') {
    return `${fontName}, system-ui, sans-serif`;
  }

  return fontName;
}

export const colors = {
  background: '#F9FAFB',
  backgroundStrong: '#F0F5F9',
  secondary: '#F0F5F9',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F2F5',
  surfaceElevated: '#FCFDFE',
  text: '#171F26',
  textMuted: '#73808C',
  textInverse: '#FFFFFF',
  border: '#E0E6EB',
  primary: '#1085A2',
  primaryDeep: '#0F7088',
  primarySoft: '#E7F3F7',
  accent: '#2BAB92',
  accentSoft: '#E5F6F2',
  warning: '#F59F0A',
  warningSoft: '#FFF4DB',
  success: '#2BAB92',
  successSoft: '#DBF1EA',
  danger: '#DC2828',
  dangerSoft: '#FDE9E9',
  infoSoft: '#E8F7FD',
  civicBlue: '#2273C3',
  civicGreen: '#2BAB92',
  civicAmber: '#F59F0A',
  civicSky: '#2BADEE',
  overlay: 'rgba(22, 37, 49, 0.08)',
  heroStart: '#1085A2',
  heroEnd: '#2BAB92',
  aquaStart: '#1085A2',
  aquaEnd: '#2BADEE',
  tourismStart: '#1085A2',
  tourismEnd: '#2BAB92',
  emergencyStart: '#DC2828',
  emergencyEnd: '#F59F0A',
  tabBar: 'rgba(255, 255, 255, 0.95)',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  display: fontStack('PlusJakartaSans_800ExtraBold'),
  displayBold: fontStack('PlusJakartaSans_700Bold'),
  displaySemiBold: fontStack('PlusJakartaSans_600SemiBold'),
  body: fontStack('PlusJakartaSans_400Regular'),
  bodyMedium: fontStack('PlusJakartaSans_500Medium'),
  bodySemiBold: fontStack('PlusJakartaSans_600SemiBold'),
  bodyBold: fontStack('PlusJakartaSans_700Bold'),
  mono: 'Courier',
} as const;

export const shadows = {
  card: {
    shadowColor: '#171F26',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  floating: {
    shadowColor: '#171F26',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
} as const;

export const layout = {
  maxWidth: 760,
  tabBarHeight: 72,
} as const;

export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    primary: colors.primary,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};
