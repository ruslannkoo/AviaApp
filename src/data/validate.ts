// Referential and range checks for the bundled dataset. Used by
// scripts/validate-data.mts (CI / pre-commit) and safe to call in dev builds.
// Type-only imports keep this file runnable directly under Node.

import type { Aircraft, AirDefense, Lang, RwrSignature, Weapon } from './schema';
import { derivedRatings } from './ratings.ts';

export interface Dataset {
  aircraft: Aircraft[];
  weapons: Weapon[];
  airDefense: AirDefense[];
  rwrSignatures: RwrSignature[];
}

const LANGS: Lang[] = ['en', 'uk', 'pl'];
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CURRENT_YEAR = new Date().getFullYear();

export function validateDataset(ds: Dataset): string[] {
  const errors: string[] = [];
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);

  const allIds = new Map<string, string>();
  const checkId = (kind: string, id: string) => {
    if (!ID_RE.test(id)) err(`${kind} ${id}`, 'id must be kebab-case');
    const prev = allIds.get(id);
    if (prev) err(`${kind} ${id}`, `duplicate id (also a ${prev})`);
    allIds.set(id, kind);
  };
  const checkText = (where: string, field: string, t: Record<Lang, string> | undefined) => {
    for (const l of LANGS) if (!t?.[l]?.trim()) err(where, `${field}.${l} is empty`);
  };

  const weaponIds = new Set(ds.weapons.map((w) => w.id));
  const rwrCodes = new Set(ds.rwrSignatures.map((s) => s.code));

  for (const a of ds.aircraft) {
    const at = `aircraft ${a.id}`;
    checkId('aircraft', a.id);
    checkText(at, 'summary', a.summary);
    checkText(at, 'combatHistory', a.combatHistory);
    if (a.firstFlight < 1940 || a.firstFlight > CURRENT_YEAR) err(at, `firstFlight ${a.firstFlight} out of range`);

    const s = a.specs;
    for (const [k, v] of Object.entries(s)) {
      if (typeof v === 'number' && (!Number.isFinite(v) || v < 0)) err(at, `specs.${k} must be >= 0`);
    }
    if (s.maxTakeoffWeightKg <= s.emptyWeightKg) err(at, 'maxTakeoffWeightKg must exceed emptyWeightKg');
    if (s.ferryRangeKm < s.combatRadiusKm) err(at, 'ferryRangeKm must be >= combatRadiusKm');
    // Mach number vs km/h at altitude: speed of sound ranges ~1060–1225 km/h.
    const kmhPerMach = s.maxSpeedKmh / s.maxSpeedMach;
    if (kmhPerMach < 1000 || kmhPerMach > 1300) err(at, `maxSpeedKmh/maxSpeedMach = ${kmhPerMach.toFixed(0)} is implausible`);
    if ((a.category.startsWith('uav') ? s.crew !== 0 : s.crew < 1)) err(at, 'crew does not match category');

    if (a.sensors.rcsSquareMeters <= 0) err(at, 'rcsSquareMeters must be > 0');
    if (!rwrCodes.has(a.sensors.rwrCode)) err(at, `unknown rwrCode ${a.sensors.rwrCode}`);

    for (const [k, v] of Object.entries(a.ratings)) {
      if (!Number.isInteger(v) || v < 1 || v > 100) err(at, `ratings.${k} must be an integer 1–100`);
    }
    const derived = derivedRatings(a);
    for (const [k, v] of Object.entries(derived)) {
      if (a.ratings[k as keyof typeof derived] !== v) err(at, `ratings.${k} is stale (expected ${v})`);
    }

    for (const w of a.compatibleWeapons) if (!weaponIds.has(w)) err(at, `unknown weapon ${w}`);
    for (const p of a.presetLoadouts) {
      for (const [pylon, w] of Object.entries(p.pylons)) {
        const n = Number(pylon);
        if (!Number.isInteger(n) || n < 1 || n > a.hardpointsCount) {
          err(at, `preset "${p.missionName}" uses pylon ${pylon} (hardpoints: ${a.hardpointsCount})`);
        }
        if (!a.compatibleWeapons.includes(w)) err(at, `preset "${p.missionName}" uses incompatible weapon ${w}`);
      }
    }
  }

  for (const w of ds.weapons) {
    const at = `weapon ${w.id}`;
    checkId('weapon', w.id);
    checkText(at, 'summary', w.summary);
    if (w.rangeKm <= 0 || w.weightKg <= 0 || w.lengthM <= 0) err(at, 'range, weight and length must be > 0');
    if (w.warheadKg !== undefined && w.warheadKg >= w.weightKg) err(at, 'warheadKg must be below weightKg');
    if (w.inServiceYear < 1940 || w.inServiceYear > CURRENT_YEAR) err(at, 'inServiceYear out of range');
  }

  for (const d of ds.airDefense) {
    const at = `air defense ${d.id}`;
    checkId('air defense', d.id);
    checkText(at, 'summary', d.summary);
    if (!rwrCodes.has(d.rwrCode)) err(at, `unknown rwrCode ${d.rwrCode}`);
    if (d.engagementRangeKm <= 0 || d.detectionRangeKm <= 0) err(at, 'ranges must be > 0');
  }

  const seenCodes = new Set<string>();
  for (const s of ds.rwrSignatures) {
    const at = `rwr ${s.code}`;
    if (seenCodes.has(s.code)) err(at, 'duplicate code');
    seenCodes.add(s.code);
    const kind = allIds.get(s.emitterId);
    if (!kind) err(at, `unknown emitterId ${s.emitterId}`);
    else if (kind === 'weapon') err(at, 'emitterId must be an aircraft or air defense system');
  }

  return errors;
}
