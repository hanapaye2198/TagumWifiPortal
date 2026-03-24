import type { QueryEnvelope } from '@/types/models';

import { getStoredValue, setStoredValue } from './storage';

interface CachedRecord<T> {
  data: T;
  lastUpdated: string;
}

const CACHE_VERSION = 'v2';

export function buildCacheStorageKey(key: string) {
  return `cache:${CACHE_VERSION}:${key}`;
}

function wait(delayMs: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

function isQueryEnvelope<T>(value: unknown): value is QueryEnvelope<T> {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<QueryEnvelope<T>>;

  return 'data' in candidate && typeof candidate.lastUpdated === 'string' && typeof candidate.source === 'string';
}

export async function getCachedOrFresh<T>(options: {
  key: string;
  producer: () => T | QueryEnvelope<T> | Promise<T | QueryEnvelope<T>>;
  delayMs?: number;
  forceRefresh?: boolean;
}): Promise<QueryEnvelope<T>> {
  const { key, producer, delayMs = 350, forceRefresh = false } = options;

  if (!forceRefresh) {
    const cached = await getStoredValue<CachedRecord<T>>(buildCacheStorageKey(key));
    if (cached) {
      return {
        data: cached.data,
        lastUpdated: cached.lastUpdated,
        source: 'cache',
      };
    }
  }

  await wait(delayMs);
  const produced = await producer();
  const envelope = isQueryEnvelope<T>(produced)
    ? produced
    : {
        data: produced,
        lastUpdated: new Date().toISOString(),
        source: 'mock' as const,
      };

  const { data, lastUpdated, source } = envelope;
  await setStoredValue(buildCacheStorageKey(key), { data, lastUpdated });

  return {
    data,
    lastUpdated,
    source,
  };
}

export async function hasCachedResource(key: string) {
  const cached = await getStoredValue<CachedRecord<unknown>>(buildCacheStorageKey(key));
  return Boolean(cached?.lastUpdated);
}
