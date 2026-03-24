import { colors } from '@/constants/tokens';
import type { AlertSeverity, AnnouncementCategory } from '@/types/models';

export const announcementCategoryLabels: Record<AnnouncementCategory, string> = {
  'city-hall': 'City Hall',
  health: 'Health',
  education: 'Education',
  traffic: 'Traffic',
  tourism: 'Tourism',
  disaster: 'Disaster',
  'social-welfare': 'Social Welfare',
};

export const announcementCategoryIcons: Record<AnnouncementCategory, string> = {
  'city-hall': 'city-variant-outline',
  health: 'heart-pulse',
  education: 'school-outline',
  traffic: 'traffic-light-outline',
  tourism: 'map-marker-star-outline',
  disaster: 'shield-alert-outline',
  'social-welfare': 'hand-heart-outline',
};

export const announcementCategoryAccentColors: Record<AnnouncementCategory, string> = {
  'city-hall': colors.primary,
  health: colors.civicGreen,
  education: colors.civicBlue,
  traffic: colors.civicAmber,
  tourism: colors.accent,
  disaster: colors.danger,
  'social-welfare': colors.civicSky,
};

export const severityBadgeTone: Record<AlertSeverity, 'primary' | 'warning' | 'danger'> = {
  info: 'primary',
  watch: 'warning',
  critical: 'danger',
};
