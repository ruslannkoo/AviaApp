import { create } from 'zustand';

interface CompareState {
  a: string;
  b: string;
  setA: (id: string) => void;
  setB: (id: string) => void;
  swap: () => void;
}

/** Current duel pair (aircraft ids). Not persisted: each session starts fresh. */
export const useCompareStore = create<CompareState>()((set) => ({
  a: 'f-16v',
  b: 'mig-29',
  setA: (a) => set({ a }),
  setB: (b) => set({ b }),
  swap: () => set((s) => ({ a: s.b, b: s.a })),
}));
