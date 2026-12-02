import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Lang } from '@/data/schema';
import type { UnitSystem } from '@/utils/units';

interface AppState {
  units: UnitSystem;
  /** Language for dataset texts (summaries, history). */
  lang: Lang;
  /** OSINT / educational disclaimer acknowledged on first launch. */
  disclaimerAccepted: boolean;
  acceptDisclaimer: () => void;
  setUnits: (u: UnitSystem) => void;
  setLang: (l: Lang) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      units: 'metric',
      lang: 'en',
      disclaimerAccepted: false,
      acceptDisclaimer: () => set({ disclaimerAccepted: true }),
      setUnits: (units) => set({ units }),
      setLang: (lang) => set({ lang }),
    }),
    {
      name: 'app-settings',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ units, lang, disclaimerAccepted }) => ({ units, lang, disclaimerAccepted }),
    },
  ),
);
