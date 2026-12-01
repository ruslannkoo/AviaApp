import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { grantReward, localDay, requestPair, type QuotaState } from '@/utils/quota';

interface MonetizationState {
  /** Last known Pro entitlement (refreshed from RevenueCat on launch). */
  isPro: boolean;
  /** Dev-only override to test the Pro experience without a store. */
  devPro: boolean;
  quota: QuotaState;
  /** Day on which premium trainer modes were unlocked by a rewarded ad. */
  trainerUnlockedDay: string | null;
  /** Runtime only: ads SDK initialised and consent allows requests. */
  adsReady: boolean;
  /** Runtime only: RevenueCat configured. */
  purchasesReady: boolean;

  setPro: (v: boolean) => void;
  setDevPro: (v: boolean) => void;
  setAdsReady: (v: boolean) => void;
  setPurchasesReady: (v: boolean) => void;
  /** Returns true if the pair may be shown (consumes quota for a new pair). */
  requestCompare: (key: string) => boolean;
  rewardCompares: () => void;
  unlockTrainerToday: () => void;
}

export const useMonetization = create<MonetizationState>()(
  persist(
    (set, get) => ({
      isPro: false,
      devPro: false,
      quota: { day: '', pairs: [], bonus: 0 },
      trainerUnlockedDay: null,
      adsReady: false,
      purchasesReady: false,

      setPro: (isPro) => set({ isPro }),
      setDevPro: (devPro) => set({ devPro }),
      setAdsReady: (adsReady) => set({ adsReady }),
      setPurchasesReady: (purchasesReady) => set({ purchasesReady }),
      requestCompare: (key) => {
        const r = requestPair(get().quota, key, localDay(new Date()), selectIsPro(get()));
        if (r.state !== get().quota) set({ quota: r.state });
        return r.allowed;
      },
      rewardCompares: () => set({ quota: grantReward(get().quota, localDay(new Date())) }),
      unlockTrainerToday: () => set({ trainerUnlockedDay: localDay(new Date()) }),
    }),
    {
      name: 'monetization',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ isPro, devPro, quota, trainerUnlockedDay }) => ({ isPro, devPro, quota, trainerUnlockedDay }),
    },
  ),
);

export const selectIsPro = (s: Pick<MonetizationState, 'isPro' | 'devPro'>) => s.isPro || (__DEV__ && s.devPro);

export const selectTrainerUnlocked = (s: MonetizationState) =>
  selectIsPro(s) || s.trainerUnlockedDay === localDay(new Date());
