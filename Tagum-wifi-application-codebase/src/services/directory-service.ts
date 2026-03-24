import { officeContacts } from '@/data/mock/offices';
import { getLiveOrFallbackResource } from '@/services/live-resource-service';

let officeSnapshot = officeContacts;

export async function getOfficeContacts(forceRefresh = false) {
  const result = await getLiveOrFallbackResource({
    cacheKey: 'office-contacts',
    path: '/offices',
    fallback: officeContacts,
    forceRefresh,
  });

  officeSnapshot = result.data;

  return result;
}

export function getOfficeById(id: string) {
  return officeSnapshot.find((item) => item.id === id) ?? officeContacts.find((item) => item.id === id) ?? null;
}
