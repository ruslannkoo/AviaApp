// Derived 1–100 ratings for the radar chart. Four axes are computed from
// specs so the chart stays consistent as data changes; agility and avionics
// are editorial scores stored in aircraft.json.
//
// This file must stay dependency-free (type-only imports) so the Node data
// validator (scripts/validate-data.mts) can import it directly.

import type { Aircraft } from './schema';

const clamp = (v: number) => Math.max(1, Math.min(100, Math.round(v)));

/** Mach 2.5 → 100. */
export const speedRating = (maxSpeedMach: number) => clamp((maxSpeedMach / 2.5) * 100);

/** 2000 km combat radius → 100. */
export const rangeRating = (combatRadiusKm: number) => clamp((combatRadiusKm / 2000) * 100);

/** 14 t external + internal payload → 100. */
export const payloadRating = (maxPayloadKg: number) => clamp((maxPayloadKg / 14000) * 100);

/**
 * Log scale on frontal RCS: 0.0001 m² → 100, 10 m² → 5.
 * Each 10× reduction in RCS adds 19 points.
 */
export const stealthRating = (rcsSquareMeters: number) =>
  clamp(100 - ((Math.log10(rcsSquareMeters) + 4) / 5) * 95);

export function derivedRatings(a: Pick<Aircraft, 'specs' | 'sensors' | 'maxPayloadKg'>) {
  return {
    speed: speedRating(a.specs.maxSpeedMach),
    range: rangeRating(a.specs.combatRadiusKm),
    payload: payloadRating(a.maxPayloadKg),
    stealth: stealthRating(a.sensors.rcsSquareMeters),
  };
}
