import type { NewsArticle } from '@/types/models';

import { getLiveOrFallbackResource } from '@/services/live-resource-service';

const newsFallback: NewsArticle[] = [];

let newsSnapshot = newsFallback;

export async function getNewsArticles(forceRefresh = false) {
  const result = await getLiveOrFallbackResource({
    cacheKey: 'news',
    path: '/news',
    fallback: newsFallback,
    forceRefresh,
  });

  newsSnapshot = result.data;

  return result;
}

export function getNewsArticleById(id: string) {
  return newsSnapshot.find((item) => item.id === id) ?? newsFallback.find((item) => item.id === id) ?? null;
}
