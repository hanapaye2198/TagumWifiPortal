import { Stack, usePathname, useRootNavigationState, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { AppProvider } from '@/providers/app-provider';
import { usePortalStore } from '@/stores/use-portal-store';

function RootNavigator() {
  const router = useRouter();
  const pathname = usePathname();
  const rootNavigationState = useRootNavigationState();
  const onboardingCompleted = usePortalStore((state) => state.onboardingCompleted);

  useEffect(() => {
    if (!rootNavigationState?.key) {
      return;
    }

    const inOnboarding = pathname === '/onboarding';

    if (!onboardingCompleted && !inOnboarding) {
      router.replace('/onboarding');
      return;
    }

    if (onboardingCompleted && inOnboarding) {
      router.replace('/');
    }
  }, [onboardingCompleted, pathname, rootNavigationState?.key, router]);

  return (
    <Stack screenOptions={{ animation: 'fade', headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="wifi-status" />
      <Stack.Screen name="wifi-scan" />
      <Stack.Screen name="announcements/[id]" />
      <Stack.Screen name="news/index" />
      <Stack.Screen name="news/[id]" />
      <Stack.Screen name="services/[id]" />
      <Stack.Screen name="directory/[id]" />
      <Stack.Screen name="barangays/index" />
      <Stack.Screen name="barangays/[id]" />
      <Stack.Screen name="emergency/index" />
      <Stack.Screen name="tourism/index" />
      <Stack.Screen name="tourism/[id]" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}
