import * as Network from 'expo-network';

import { hasCachedResource } from '@/lib/cache';
import { getAnnouncements } from '@/services/announcement-service';
import { getBarangays } from '@/services/barangay-service';
import { getOfficeContacts } from '@/services/directory-service';
import { getEmergencyAlerts, getEmergencyGuides } from '@/services/emergency-service';
import { getNewsArticles } from '@/services/news-service';
import { getServiceCategories } from '@/services/service-service';
import { getTourismPlaces } from '@/services/tourism-service';
import { getVoucherPlans } from '@/services/voucher-service';

type BootstrapLoader = () => Promise<unknown>;

interface BootstrapResource {
  key: string;
  label: string;
  load: BootstrapLoader;
}

const minimumBootstrapResources: BootstrapResource[] = [
  {
    key: 'announcements',
    label: 'Announcements',
    load: () => getAnnouncements(true),
  },
  {
    key: 'news',
    label: 'News',
    load: () => getNewsArticles(true),
  },
  {
    key: 'barangays',
    label: 'Barangays',
    load: () => getBarangays(true),
  },
  {
    key: 'service-categories',
    label: 'Services',
    load: () => getServiceCategories(true),
  },
  {
    key: 'office-contacts',
    label: 'Directory',
    load: () => getOfficeContacts(true),
  },
  {
    key: 'emergency-alerts',
    label: 'Emergency alerts',
    load: () => getEmergencyAlerts(true),
  },
  {
    key: 'emergency-guides',
    label: 'Emergency guides',
    load: () => getEmergencyGuides(true),
  },
  {
    key: 'tourism-places',
    label: 'Tourism',
    load: () => getTourismPlaces(true),
  },
  {
    key: 'voucher-plans-v2',
    label: 'Voucher plans',
    load: () => getVoucherPlans(true),
  },
];

export async function hasMinimumOfflineDataset() {
  const cacheStates = await Promise.all(
    minimumBootstrapResources.map(async (resource) => hasCachedResource(resource.key))
  );

  return cacheStates.every(Boolean);
}

export async function getMissingOfflineDatasetLabels() {
  const cacheStates = await Promise.all(
    minimumBootstrapResources.map(async (resource) => ({
      label: resource.label,
      hasCache: await hasCachedResource(resource.key),
    }))
  );

  return cacheStates.filter((item) => !item.hasCache).map((item) => item.label);
}

export async function isBootstrapNetworkAvailable() {
  const networkState = await Network.getNetworkStateAsync();
  return Boolean(networkState.isConnected);
}

export async function bootstrapMinimumOfflineDataset() {
  for (const resource of minimumBootstrapResources) {
    await resource.load();
  }
}

export function getMinimumOfflineDatasetSize() {
  return minimumBootstrapResources.length;
}
