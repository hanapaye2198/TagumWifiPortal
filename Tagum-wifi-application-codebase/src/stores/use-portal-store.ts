import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type {
  NetworkPreviewMode,
  PortalRegistration,
  User,
  VoucherPurchase,
  WifiQrPayload,
} from '@/types/models';

const MINIMUM_VOUCHER_PRICE_PHP = 15;

interface PortalState {
  onboardingCompleted: boolean;
  networkPreviewMode: NetworkPreviewMode;
  profile: User;
  lastScannedWifiQr: WifiQrPayload | null;
  completeOnboarding: () => void;
  updateProfile: (profile: Partial<User>) => void;
  toggleBookmarkedService: (serviceId: string) => void;
  toggleSavedOffice: (officeId: string) => void;
  setNetworkPreviewMode: (mode: NetworkPreviewMode) => void;
  setLastScannedWifiQr: (payload: WifiQrPayload | null) => void;
  completePortalRegistration: (registration: PortalRegistration) => void;
  activateVoucher: (voucher: VoucherPurchase) => void;
  clearActiveVoucher: () => void;
  resetPreferences: () => void;
}

const defaultProfile: User = {
  fullName: 'Juan Dela Cruz',
  role: 'resident',
  mobileNumber: null,
  portalUserId: null,
  portalRegisteredAt: null,
  activeVoucher: null,
  preferredBarangayId: 'magugpo-east',
  notificationPreferences: {
    announcements: true,
    emergency: true,
    services: true,
    tourism: false,
  },
  bookmarkedServiceIds: [],
  savedOfficeIds: [],
};

export const usePortalStore = create<PortalState>()(
  persist(
    (set) => ({
      onboardingCompleted: false,
      networkPreviewMode: 'demo-connected',
      profile: defaultProfile,
      lastScannedWifiQr: null,
      completeOnboarding: () => set({ onboardingCompleted: true }),
      updateProfile: (profile) =>
        set((state) => ({
          profile: {
            ...state.profile,
            ...profile,
            notificationPreferences: {
              ...state.profile.notificationPreferences,
              ...profile.notificationPreferences,
            },
          },
        })),
      setLastScannedWifiQr: (payload) => set({ lastScannedWifiQr: payload }),
      completePortalRegistration: (registration) =>
        set((state) => ({
          profile: {
            ...state.profile,
            mobileNumber: registration.mobileNumber,
            portalUserId: registration.userId,
            portalRegisteredAt: registration.registeredAt,
            activeVoucher:
              state.profile.mobileNumber !== null && state.profile.mobileNumber !== registration.mobileNumber
                ? null
                : state.profile.activeVoucher,
          },
        })),
      activateVoucher: (voucher) =>
        set((state) => ({
          profile: {
            ...state.profile,
            activeVoucher: voucher,
          },
        })),
      clearActiveVoucher: () =>
        set((state) => ({
          profile: {
            ...state.profile,
            activeVoucher: null,
          },
        })),
      toggleBookmarkedService: (serviceId) =>
        set((state) => {
          const exists = state.profile.bookmarkedServiceIds.includes(serviceId);
          return {
            profile: {
              ...state.profile,
              bookmarkedServiceIds: exists
                ? state.profile.bookmarkedServiceIds.filter((id) => id !== serviceId)
                : [...state.profile.bookmarkedServiceIds, serviceId],
            },
          };
        }),
      toggleSavedOffice: (officeId) =>
        set((state) => {
          const exists = state.profile.savedOfficeIds.includes(officeId);
          return {
            profile: {
              ...state.profile,
              savedOfficeIds: exists
                ? state.profile.savedOfficeIds.filter((id) => id !== officeId)
                : [...state.profile.savedOfficeIds, officeId],
            },
          };
        }),
      setNetworkPreviewMode: (mode) => set({ networkPreviewMode: mode }),
      resetPreferences: () =>
        set({
          onboardingCompleted: false,
          networkPreviewMode: 'demo-connected',
          profile: defaultProfile,
          lastScannedWifiQr: null,
        }),
    }),
    {
      name: 'tagum-city-wifi-portal-store-v4',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (persistedState) => {
        const state = persistedState as PortalState | undefined;

        if (!state) {
          return {
            onboardingCompleted: false,
            networkPreviewMode: 'demo-connected',
            profile: defaultProfile,
            lastScannedWifiQr: null,
          };
        }

        const activeVoucher = state.profile?.activeVoucher;
        const sanitizedVoucher =
          activeVoucher && activeVoucher.amountPhp < MINIMUM_VOUCHER_PRICE_PHP ? null : activeVoucher ?? null;

        return {
          ...state,
          profile: {
            ...defaultProfile,
            ...state.profile,
            activeVoucher: sanitizedVoucher,
            notificationPreferences: {
              ...defaultProfile.notificationPreferences,
              ...state.profile?.notificationPreferences,
            },
          },
        };
      },
    }
  )
);
