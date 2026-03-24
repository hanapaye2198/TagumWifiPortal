import { useEffect, useRef } from 'react';
import {
  useQuery,
  useQueryClient,
  type QueryKey,
  type UseQueryOptions,
} from '@tanstack/react-query';

import { isBackendConfigured } from '@/lib/api-client';
import type { QueryEnvelope } from '@/types/models';

type ResourceLoader<T> = (forceRefresh?: boolean) => Promise<QueryEnvelope<T>>;

export function useResourceQuery<TData>(
  queryKey: QueryKey,
  loader: ResourceLoader<TData>,
  options?: Omit<UseQueryOptions<QueryEnvelope<TData>>, 'queryKey' | 'queryFn'>
) {
  const queryClient = useQueryClient();
  const attemptedLiveRefresh = useRef(false);
  const query = useQuery({
    queryKey,
    queryFn: () => loader(false),
    ...options,
  });

  useEffect(() => {
    if (!isBackendConfigured() || attemptedLiveRefresh.current || query.data?.source !== 'cache') {
      return;
    }

    attemptedLiveRefresh.current = true;
    let cancelled = false;

    void loader(true)
      .then((fresh) => {
        if (!cancelled) {
          queryClient.setQueryData(queryKey, fresh);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [loader, query.data?.source, queryClient, queryKey]);

  async function refresh() {
    const fresh = await loader(true);
    queryClient.setQueryData(queryKey, fresh);
    return fresh;
  }

  return {
    ...query,
    refresh,
  };
}
