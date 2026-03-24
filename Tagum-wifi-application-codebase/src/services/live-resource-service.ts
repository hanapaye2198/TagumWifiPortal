import { getCachedOrFresh } from '@/lib/cache';
import { isBackendConfigured, normalizeQueryEnvelope, requestJson } from '@/lib/api-client';
import type { QueryEnvelope } from '@/types/models';

interface LiveResourceOptions<T> {
  cacheKey: string;
  path: string;
  fallback: T;
  forceRefresh?: boolean;
}

export async function getLiveOrFallbackResource<T>({
  cacheKey,
  path,
  fallback,
  forceRefresh = false,
}: LiveResourceOptions<T>): Promise<QueryEnvelope<T>> {
  return getCachedOrFresh({
    key: cacheKey,
    forceRefresh,
    producer: async () => {
      if (!isBackendConfigured()) {
        return fallback;
      }

      const payload = await requestJson<T | QueryEnvelope<T>>(path);
      return normalizeQueryEnvelope(payload);
    },
  });
}
