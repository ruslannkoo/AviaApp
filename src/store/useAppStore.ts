import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LANGS, type Lang } from '@/data/schema';
import type { UnitSystem } from '@/utils/units';

/** First-launch language: the device language when the app supports it, else English. */
function deviceLang(): Lang {
  try {
    const tag = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    const base = tag.split(/[-_]/)[0];
    return (LANGS as readonly string[]).includes(base) ? (base as Lang) : 'en';
  } catch {
    return 'en';
  }
}

interface AppState {
  units: UnitSystem;
  /** Interface and dataset language (summaries, history). */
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
      lang: deviceLang(),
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
