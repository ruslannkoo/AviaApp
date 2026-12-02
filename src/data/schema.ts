// Data model for the offline encyclopedia. All figures come from open
// sources (manufacturer data, public references) and are approximate.
// Values marked "estimate" in comments are not officially published
// (e.g. radar cross-section) and are rounded public estimates.

export type Lang = 'en' | 'uk' | 'pl';
export const LANGS: readonly Lang[] = ['en', 'uk', 'pl'];

export type LocalizedText = Record<Lang, string>;

// ---------------------------------------------------------------------------
// Aircraft & UAVs
// ---------------------------------------------------------------------------

export type Category =
  | 'fighter'
  | 'attacker'
  | 'bomber'
  | 'awacs'
  | 'uav_strike'
  | 'uav_kamikaze'
  | 'uav_recon';

export type Generation = '4' | '4+' | '4++' | '5' | 'UAV' | 'OTHER';

/**
 * 'SAR' covers ground-mapping radars on UAVs and ISR platforms (no
 * air-to-air detection range); 'Optical' means EO/IR sensors only.
 */
export type RadarType = 'AESA' | 'PESA' | 'Pulse-Doppler' | 'SAR' | 'Optical' | 'None';

export interface Aircraft {
  id: string;
  name: string;
  natoCode?: string;
  manufacturer: string;
  originCountry: string;
  category: Category;
  generation: Generation;
  /** Year of first flight of this variant (or of the type for older designs). */
  firstFlight: number;
  inService: boolean;

  specs: {
    /** 0 for uncrewed aircraft. */
    crew: number;
    lengthM: number;
    wingspanM: number;
    emptyWeightKg: number;
    maxTakeoffWeightKg: number;
    maxSpeedMach: number;
    maxSpeedKmh: number;
    /** For one-way munitions: maximum one-way range. */
    combatRadiusKm: number;
    ferryRangeKm: number;
    serviceCeilingM: number;
    /** At loaded weight; 0 when not meaningful (propeller UAVs). */
    thrustToWeight: number;
    gLimit: string;
  };

  sensors: {
    radarName: string;
    radarType: RadarType;
    /** Detection range vs a 3 m² target (estimate); 0 when not applicable. */
    detectionRangeVs3m2Km: number;
    /** Frontal radar cross-section (estimate). */
    rcsSquareMeters: number;
    hasIrst: boolean;
    /** Symbol id in rwr_signatures.json. */
    rwrCode: string;
  };

  /** 1–100 scores used by the radar chart. See src/data/ratings.ts. */
  ratings: Ratings;

  hardpointsCount: number;
  maxPayloadKg: number;
  /** Weapon ids from weapons.json. */
  compatibleWeapons: string[];
  presetLoadouts: {
    missionName: string;
    /** Pylon number (1-based, left to right) → weapon id. */
    pylons: Record<number, string>;
  }[];

  /** Asset keys (paths under assets/); files are added in later stages. */
  media: {
    heroImage: string;
    silhouetteTop: string;
    silhouetteFront: string;
    silhouetteSide: string;
    soundSample?: string;
  };

  summary: LocalizedText;
  combatHistory: LocalizedText;
}

export interface Ratings {
  speed: number;
  agility: number;
  avionics: number;
  stealth: number;
  payload: number;
  range: number;
}

export const RATING_KEYS: readonly (keyof Ratings)[] = [
  'speed',
  'agility',
  'avionics',
  'stealth',
  'payload',
  'range',
];

// ---------------------------------------------------------------------------
// Weapons
// ---------------------------------------------------------------------------

export type WeaponType =
  | 'aam' // air-to-air missile
  | 'agm' // air-to-ground missile
  | 'cruise' // air-launched cruise missile
  | 'arm' // anti-radiation missile
  | 'guided_bomb';

export interface Weapon {
  id: string;
  name: string;
  natoCode?: string;
  manufacturer: string;
  originCountry: string;
  type: WeaponType;
  guidance: string;
  /** Maximum published range (estimate where not official). */
  rangeKm: number;
  /** Omitted for unpowered weapons (glide bombs). */
  speedMach?: number;
  weightKg: number;
  /** Omitted when not publicly disclosed. */
  warheadKg?: number;
  lengthM: number;
  /** Year of entry into service. */
  inServiceYear: number;
  inService: boolean;
  media: {
    heroImage: string;
    silhouetteSide: string;
  };
  summary: LocalizedText;
}

// ---------------------------------------------------------------------------
// Air defense
// ---------------------------------------------------------------------------

export type AirDefenseType = 'long_range' | 'medium_range' | 'short_range' | 'spaag';

export interface AirDefense {
  id: string;
  name: string;
  natoCode?: string;
  manufacturer: string;
  originCountry: string;
  type: AirDefenseType;
  radarName: string;
  /** Search radar instrumented range (estimate). */
  detectionRangeKm: number;
  /** Maximum engagement range with the longest-range interceptor listed. */
  engagementRangeKm: number;
  engagementAltitudeMaxM: number;
  interceptors: string;
  mobile: boolean;
  /** Year of entry into service of the system family. */
  inServiceYear: number;
  inService: boolean;
  /** Symbol id in rwr_signatures.json. */
  rwrCode: string;
  media: {
    heroImage: string;
    silhouetteSide: string;
  };
  summary: LocalizedText;
}

// ---------------------------------------------------------------------------
// RWR trainer
// ---------------------------------------------------------------------------

export type EmitterRole = 'airborne' | 'sam_search' | 'sam_track' | 'aaa';

/**
 * One symbol on the app's RWR display. Symbols and tones are the app's own
 * simplified training convention, not real-world threat library data.
 */
export interface RwrSignature {
  /** Symbol shown on the RWR scope (2–3 characters). */
  code: string;
  role: EmitterRole;
  /** Aircraft or air-defense id this symbol represents. */
  emitterId: string;
  /** Synthetic tone used by the trainer (Hz). */
  toneHz: number;
  /** Synthetic tone repetition pattern. */
  pattern: 'steady' | 'pulsed' | 'warble';
}
