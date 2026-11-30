// Unit conversion and formatting for metric / imperial display.
// Dependency-free so it can be unit-tested under plain Node.

export type UnitSystem = 'metric' | 'imperial';

const M_TO_FT = 3.28084;
const KM_TO_MI = 0.621371;
const KG_TO_LB = 2.20462;

/** Groups thousands with a thin space-free comma: 12345 → "12,345". */
export function groupDigits(n: number, decimals = 0): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [int, frac] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 ? '-' : '') + grouped + (frac ? `.${frac}` : '');
}

/** Short lengths (aircraft dimensions): m ↔ ft, one decimal. */
export const formatLength = (m: number, u: UnitSystem) =>
  u === 'metric' ? `${groupDigits(m, 1)} m` : `${groupDigits(m * M_TO_FT, 1)} ft`;

/** Altitudes / ceilings: m ↔ ft, rounded to 10. */
export const formatAltitude = (m: number, u: UnitSystem) =>
  u === 'metric'
    ? `${groupDigits(Math.round(m / 10) * 10)} m`
    : `${groupDigits(Math.round((m * M_TO_FT) / 10) * 10)} ft`;

/** Distances / ranges: km ↔ mi. */
export const formatDistance = (km: number, u: UnitSystem) => {
  const v = u === 'metric' ? km : km * KM_TO_MI;
  return `${groupDigits(v, v < 10 && v % 1 !== 0 ? 1 : 0)} ${u === 'metric' ? 'km' : 'mi'}`;
};

/** Masses: kg ↔ lb. */
export const formatMass = (kg: number, u: UnitSystem) =>
  u === 'metric' ? `${groupDigits(kg)} kg` : `${groupDigits(kg * KG_TO_LB)} lb`;

/** Speeds: km/h ↔ mph. */
export const formatSpeed = (kmh: number, u: UnitSystem) =>
  u === 'metric' ? `${groupDigits(kmh)} km/h` : `${groupDigits(kmh * KM_TO_MI)} mph`;

/** Radar cross-section is always shown in m² (the convention in both systems). */
export const formatRcs = (m2: number) => `${m2 < 0.01 ? m2.toPrecision(1) : groupDigits(m2, m2 < 1 ? 2 : 1)} m²`;

/** Mach number: two decimals below Mach 1 (UAVs), one above. */
export const formatMach = (mach: number) => `M ${mach.toFixed(mach < 1 ? 2 : 1)}`;
