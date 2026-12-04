import type { WeaponType } from './schema';

// Translated labels (categories, weapon types…) live in src/i18n.

/** Short tags used on pylon markers (NATO-style, not translated). */
export const weaponTypeShort: Record<WeaponType, string> = {
  aam: 'AAM',
  agm: 'AGM',
  cruise: 'ALCM',
  arm: 'ARM',
  guided_bomb: 'GB',
};
