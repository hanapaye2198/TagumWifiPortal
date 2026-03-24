import type { Announcement } from '@/types/models';

import { getLiveOrFallbackResource } from '@/services/live-resource-service';

const announcementFallback: Announcement[] = [];

let announcementSnapshot = announcementFallback;

export async function getAnnouncements(forceRefresh = false) {
  const result = await getLiveOrFallbackResource({
    cacheKey: 'announcements',
    path: '/announcements',
    fallback: announcementFallback,
    forceRefresh,
  });

  announcementSnapshot = result.data;

  return result;
}

export function getAnnouncementById(id: string) {
  return announcementSnapshot.find((item) => item.id === id) ?? announcementFallback.find((item) => item.id === id) ?? null;
}
