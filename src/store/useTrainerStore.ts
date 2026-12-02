import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { TrainerModeId } from '@/trainer/modes';

interface TrainerState {
  best: Partial<Record<TrainerModeId, number>>;
  /** Records a finished round; returns true if it is a new best. */
  recordScore: (mode: TrainerModeId, score: number) => boolean;
}

export const useTrainerStore = create<TrainerState>()(
  persist(
    (set, get) => ({
      best: {},
      recordScore: (mode, score) => {
        const prev = get().best[mode] ?? 0;
        if (score <= prev) return false;
        set({ best: { ...get().best, [mode]: score } });
        return true;
      },
    }),
    { name: 'trainer', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
