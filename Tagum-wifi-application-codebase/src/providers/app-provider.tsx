import { ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

import {
  BootstrapBlockingScreen,
  BootstrapLoadingScreen,
} from '@/components/feedback/bootstrap-blocking-screen';
import { navigationTheme } from '@/constants/tokens';
import { useAppBootstrap } from '@/hooks/use-app-bootstrap';
import { useStoreHydrated } from '@/hooks/use-store-hydrated';
import { getMinimumOfflineDatasetSize } from '@/services/bootstrap-service';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 15 * 60 * 1000,
      retry: 1,
    },
  },
});

export function AppProvider({ children }: { children: ReactNode }) {
  const hydrated = useStoreHydrated();
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const bootstrap = useAppBootstrap(hydrated && fontsLoaded);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider value={navigationTheme}>
            <StatusBar style="dark" />
            {!hydrated ? (
              <BootScreen
                description="Loading local session and app preferences."
                title="Preparing Tagum WiFi access"
              />
            ) : bootstrap.phase === 'checking' ? (
              <BootScreen
                description="Checking whether this device already has the minimum offline dataset."
                title="Checking local data"
              />
            ) : bootstrap.phase === 'syncing' ? (
              <BootScreen
                description={`Preparing ${getMinimumOfflineDatasetSize()} core datasets for offline reading and faster startup.`}
                title="Syncing local data"
              />
            ) : bootstrap.phase === 'offline-required' || bootstrap.phase === 'failed' ? (
              <BootstrapBlockingScreen
                error={bootstrap.error}
                missingLabels={bootstrap.missingLabels}
                mode={bootstrap.phase}
                onRetry={bootstrap.retry}
              />
            ) : (
              children
            )}
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function BootScreen({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <BootstrapLoadingScreen description={description} title={title} />
  );
}
