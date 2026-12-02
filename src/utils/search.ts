// Catalog search and filtering. Dependency-free (type-only imports).

import type { Aircraft, AirDefense, Category, Weapon, WeaponType, AirDefenseType } from '../data/schema';

/** Lowercases and strips punctuation/diacritics so "F/A-18", "fa18" and "f a 18" match. */
export function normalize(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9Ѐ-ӿ]+/g, '');
}

type Searchable = { id: string; name: string; natoCode?: string; manufacturer: string; originCountry: string };

export function matchesQuery(item: Searchable, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  return [item.id, item.name, item.natoCode ?? '', item.manufacturer, item.originCountry].some((f) =>
    normalize(f).includes(q),
  );
}

export type AircraftFilter = 'all' | 'fighter' | 'attack_bomber' | 'awacs' | 'uav';

export const aircraftFilterCategories: Record<Exclude<AircraftFilter, 'all'>, Category[]> = {
  fighter: ['fighter'],
  attack_bomber: ['attacker', 'bomber'],
  awacs: ['awacs'],
  uav: ['uav_strike', 'uav_kamikaze', 'uav_recon'],
};

export function filterAircraft(items: Aircraft[], query: string, filter: AircraftFilter): Aircraft[] {
  const cats = filter === 'all' ? null : aircraftFilterCategories[filter];
  return items.filter((a) => (!cats || cats.includes(a.category)) && matchesQuery(a, query));
}

export function filterWeapons(items: Weapon[], query: string, type: WeaponType | 'all'): Weapon[] {
  return items.filter((w) => (type === 'all' || w.type === type) && matchesQuery(w, query));
}

export function filterAirDefense(items: AirDefense[], query: string, type: AirDefenseType | 'all'): AirDefense[] {
  return items.filter((d) => (type === 'all' || d.type === type) && matchesQuery(d, query));
}
