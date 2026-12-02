// Simplified duel maths. Dependency-free (type-only imports).
//
// Radar range scales with the fourth root of target RCS (radar equation with
// everything else held constant): R = R_3m² · (RCS / 3)^0.25.
// Ignores aspect, clutter, jamming, altitude, datalinks and AWACS support —
// the UI must present results as rough, educational estimates.

import type { Aircraft, Weapon } from '../data/schema';

export const REFERENCE_RCS_M2 = 3;

/** Detection range (km) of a radar rated `baseVs3m2Km` against a target of `rcsM2`. */
export function detectionRangeKm(baseVs3m2Km: number, rcsM2: number): number {
  if (baseVs3m2Km <= 0 || rcsM2 <= 0) return 0;
  return baseVs3m2Km * Math.pow(rcsM2 / REFERENCE_RCS_M2, 0.25);
}

/** Longest-range air-to-air missile the aircraft can carry, if any in the database. */
export function longestAam(
  a: Pick<Aircraft, 'compatibleWeapons'>,
  getWeapon: (id: string) => Weapon | undefined,
): Weapon | undefined {
  let best: Weapon | undefined;
  for (const id of a.compatibleWeapons) {
    const w = getWeapon(id);
    if (w?.type === 'aam' && (!best || w.rangeKm > best.rangeKm)) best = w;
  }
  return best;
}

export interface SideResult {
  /** How far this side's radar sees the opponent (km); 0 = no air-to-air radar. */
  detectsAtKm: number;
  missile?: Weapon;
  /** Range at which this side can both see and reach the opponent (km). */
  firstShotKm: number;
}

export interface DuelResult {
  a: SideResult;
  b: SideResult;
  /** Who detects first, or 'tie' within 5 % / 'none' if neither has radar. */
  firstLook: 'a' | 'b' | 'tie' | 'none';
  /** Who can shoot first, by the same rules. */
  firstShot: 'a' | 'b' | 'tie' | 'none';
}

const leader = (x: number, y: number): 'a' | 'b' | 'tie' | 'none' => {
  if (x <= 0 && y <= 0) return 'none';
  const hi = Math.max(x, y);
  if (Math.abs(x - y) / hi < 0.05) return 'tie';
  return x > y ? 'a' : 'b';
};

function side(
  self: Pick<Aircraft, 'sensors' | 'compatibleWeapons'>,
  other: Pick<Aircraft, 'sensors'>,
  getWeapon: (id: string) => Weapon | undefined,
): SideResult {
  const detectsAtKm = detectionRangeKm(self.sensors.detectionRangeVs3m2Km, other.sensors.rcsSquareMeters);
  const missile = longestAam(self, getWeapon);
  return { detectsAtKm, missile, firstShotKm: missile ? Math.min(detectsAtKm, missile.rangeKm) : 0 };
}

export function analyzeDuel(
  a: Pick<Aircraft, 'sensors' | 'compatibleWeapons'>,
  b: Pick<Aircraft, 'sensors' | 'compatibleWeapons'>,
  getWeapon: (id: string) => Weapon | undefined,
): DuelResult {
  const sa = side(a, b, getWeapon);
  const sb = side(b, a, getWeapon);
  return {
    a: sa,
    b: sb,
    firstLook: leader(sa.detectsAtKm, sb.detectsAtKm),
    firstShot: leader(sa.firstShotKm, sb.firstShotKm),
  };
}
