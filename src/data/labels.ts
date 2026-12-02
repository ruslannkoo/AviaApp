import type { AirDefenseType, Category, Generation, WeaponType } from './schema';

export const categoryLabel: Record<Category, string> = {
  fighter: 'Fighter',
  attacker: 'Attack',
  bomber: 'Bomber',
  awacs: 'AEW&C',
  uav_strike: 'Strike UAV',
  uav_kamikaze: 'Loitering / one-way UAV',
  uav_recon: 'Recon UAV',
};

export const generationLabel = (g: Generation) => (g === 'UAV' || g === 'OTHER' ? g : `Gen ${g}`);

export const weaponTypeLabel: Record<WeaponType, string> = {
  aam: 'Air-to-air',
  agm: 'Air-to-ground',
  cruise: 'Cruise missile',
  arm: 'Anti-radiation',
  guided_bomb: 'Guided bomb',
};

/** Short tags used on pylon markers. */
export const weaponTypeShort: Record<WeaponType, string> = {
  aam: 'AAM',
  agm: 'AGM',
  cruise: 'ALCM',
  arm: 'ARM',
  guided_bomb: 'GB',
};

export const airDefenseTypeLabel: Record<AirDefenseType, string> = {
  long_range: 'Long-range SAM',
  medium_range: 'Medium-range SAM',
  short_range: 'Short-range SAM',
  spaag: 'Self-propelled AA gun',
};
