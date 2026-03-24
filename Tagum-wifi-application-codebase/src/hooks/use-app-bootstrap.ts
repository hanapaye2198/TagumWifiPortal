import { useEffect, useState } from 'react';

import {
  bootstrapMinimumOfflineDataset,
  getMissingOfflineDatasetLabels,
  hasMinimumOfflineDataset,
  isBootstrapNetworkAvailable,
} from '@/services/bootstrap-service';

export type AppBootstrapPhase = 'checking' | 'syncing' | 'ready' | 'offline-required' | 'failed';

interface AppBootstrapState {
  phase: AppBootstrapPhase;
  error: string | null;
  missingLabels: string[];
  retry: () => void;
}

export function useAppBootstrap(enabled: boolean): AppBootstrapState {
  const [phase, setPhase] = useState<AppBootstrapPhase>('checking');
  const [error, setError] = useState<string | null>(null);
  const [missingLabels, setMissingLabels] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let cancelled = false;

    async function runBootstrap() {
      setPhase('checking');
      setError(null);

      const hasOfflineDataset = await hasMinimumOfflineDataset();

      if (cancelled) {
        return;
      }

      if (hasOfflineDataset) {
        setMissingLabels([]);
        setPhase('ready');
        return;
      }

      const nextMissingLabels = await getMissingOfflineDatasetLabels();

      if (cancelled) {
        return;
      }

      setMissingLabels(nextMissingLabels);

      const networkAvailable = await isBootstrapNetworkAvailable();

      if (cancelled) {
        return;
      }

      if (!networkAvailable) {
        setPhase('offline-required');
        return;
      }

      setPhase('syncing');

      try {
        await bootstrapMinimumOfflineDataset();

        if (cancelled) {
          return;
        }

        setMissingLabels([]);
        setPhase('ready');
      } catch (bootstrapError) {
        if (cancelled) {
          return;
        }

        const latestNetworkAvailable = await isBootstrapNetworkAvailable();

        if (cancelled) {
          return;
        }

        setError(
          bootstrapError instanceof Error
            ? bootstrapError.message
            : 'Initial app data could not be prepared on this device.'
        );
        setPhase(latestNetworkAvailable ? 'failed' : 'offline-required');
      }
    }

    void runBootstrap();

    return () => {
      cancelled = true;
    };
  }, [attempt, enabled]);

  return {
    phase,
    error,
    missingLabels,
    retry: () => setAttempt((current) => current + 1),
  };
}
