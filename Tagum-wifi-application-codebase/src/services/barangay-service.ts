import { barangays } from '@/data/mock/barangays';
import { getLiveOrFallbackResource } from '@/services/live-resource-service';

let barangaySnapshot = barangays;

export async function getBarangays(forceRefresh = false) {
  const result = await getLiveOrFallbackResource({
    cacheKey: 'barangays',
    path: '/barangays',
    fallback: barangays,
    forceRefresh,
  });

  barangaySnapshot = result.data;

  return result;
}

export function getBarangayById(id: string) {
  return barangaySnapshot.find((item) => item.id === id) ?? barangays.find((item) => item.id === id) ?? null;
}
