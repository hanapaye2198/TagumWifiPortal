import { emergencyAlerts, emergencyGuides } from '@/data/mock/emergency';
import { getLiveOrFallbackResource } from '@/services/live-resource-service';

let emergencyAlertSnapshot = emergencyAlerts;

export async function getEmergencyAlerts(forceRefresh = false) {
  const result = await getLiveOrFallbackResource({
    cacheKey: 'emergency-alerts',
    path: '/emergency/alerts',
    fallback: emergencyAlerts,
    forceRefresh,
  });

  emergencyAlertSnapshot = result.data;

  return result;
}

export async function getEmergencyGuides(forceRefresh = false) {
  return getLiveOrFallbackResource({
    cacheKey: 'emergency-guides',
    path: '/emergency/guides',
    fallback: emergencyGuides,
    forceRefresh,
  });
}

export function getLatestCriticalAlert() {
  return (
    emergencyAlertSnapshot.find((item) => item.status === 'active') ??
    emergencyAlerts.find((item) => item.status === 'active') ??
    null
  );
}
