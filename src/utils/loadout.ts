// Loadout arithmetic. Dependency-free (type-only imports).

import type { Aircraft, Weapon } from '../data/schema';

export interface LoadoutSummary {
  totalKg: number;
  /** Weapon id → count, in first-seen pylon order. */
  counts: { weaponId: string; count: number }[];
  overweight: boolean;
}

export function summarizeLoadout(
  aircraft: Pick<Aircraft, 'maxPayloadKg'>,
  pylons: Record<number, string>,
  getWeapon: (id: string) => Pick<Weapon, 'weightKg'> | undefined,
): LoadoutSummary {
  const order = Object.keys(pylons)
    .map(Number)
    .sort((a, b) => a - b);
  const counts = new Map<string, number>();
  let totalKg = 0;
  for (const p of order) {
    const id = pylons[p];
    counts.set(id, (counts.get(id) ?? 0) + 1);
    totalKg += getWeapon(id)?.weightKg ?? 0;
  }
  return {
    totalKg,
    counts: [...counts].map(([weaponId, count]) => ({ weaponId, count })),
    overweight: totalKg > aircraft.maxPayloadKg,
  };
}
