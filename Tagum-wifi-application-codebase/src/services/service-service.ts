import { serviceCategories } from '@/data/mock/services';
import { getLiveOrFallbackResource } from '@/services/live-resource-service';

let serviceSnapshot = serviceCategories;

export async function getServiceCategories(forceRefresh = false) {
  const result = await getLiveOrFallbackResource({
    cacheKey: 'service-categories',
    path: '/services',
    fallback: serviceCategories,
    forceRefresh,
  });

  serviceSnapshot = result.data;

  return result;
}

export function getServiceById(id: string) {
  return serviceSnapshot.find((item) => item.id === id) ?? serviceCategories.find((item) => item.id === id) ?? null;
}
