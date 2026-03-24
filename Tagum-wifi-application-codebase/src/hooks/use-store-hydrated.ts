import { useEffect, useState } from 'react';

import { usePortalStore } from '@/stores/use-portal-store';

export function useStoreHydrated() {
  const [hydrated, setHydrated] = useState(usePortalStore.persist.hasHydrated());

  useEffect(() => {
    const unsubscribeHydrate = usePortalStore.persist.onHydrate(() => setHydrated(false));
    const unsubscribeFinish = usePortalStore.persist.onFinishHydration(() => setHydrated(true));

    void usePortalStore.persist.rehydrate();
    setHydrated(usePortalStore.persist.hasHydrated());

    return () => {
      unsubscribeHydrate();
      unsubscribeFinish();
    };
  }, []);

  return hydrated;
}
