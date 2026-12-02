import aircraftJson from './aircraft.json';
import airDefenseJson from './air_defense.json';
import rwrJson from './rwr_signatures.json';
import type { Aircraft, AirDefense, RwrSignature, Weapon } from './schema';
import weaponsJson from './weapons.json';

export * from './schema';

// JSON imports widen string unions to `string`; schema.ts is the contract and
// scripts/validate-data.mts enforces it, so the casts are checked at build time.
export const aircraft = aircraftJson as unknown as Aircraft[];
export const weapons = weaponsJson as unknown as Weapon[];
export const airDefense = airDefenseJson as unknown as AirDefense[];
export const rwrSignatures = rwrJson as unknown as RwrSignature[];

const byId = <T extends { id: string }>(items: T[]) => new Map(items.map((i) => [i.id, i]));

const aircraftById = byId(aircraft);
const weaponsById = byId(weapons);
const airDefenseById = byId(airDefense);
const rwrByCode = new Map(rwrSignatures.map((s) => [s.code, s]));

export const getAircraft = (id: string) => aircraftById.get(id);
export const getWeapon = (id: string) => weaponsById.get(id);
export const getAirDefense = (id: string) => airDefenseById.get(id);
export const getRwrSignature = (code: string) => rwrByCode.get(code);

/** Weapons an aircraft can carry, in the order listed in its data. */
export const weaponsFor = (a: Aircraft) =>
  a.compatibleWeapons.map(getWeapon).filter((w): w is Weapon => w !== undefined);

/** Aircraft that can carry a given weapon. */
export const carriersOf = (weaponId: string) =>
  aircraft.filter((a) => a.compatibleWeapons.includes(weaponId));
