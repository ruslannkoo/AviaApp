# AeroForce DB

App id: `com.aeroforcedb.app` (Android package and iOS bundle id — permanent once published).

Offline military aviation encyclopedia & tactical analyzer (Android / Google Play).

Stack: Expo SDK 58 · Expo Router · TypeScript (strict) · NativeWind 4 (Tailwind 3.4) · react-native-svg · Zustand · EAS Build.

## Commands

```bash
npm install
npx expo start          # dev server (Expo Go / dev build)
npm run typecheck       # tsc --noEmit
npm run lint            # expo lint
npm test                # unit tests for src/utils (node:test, no extra deps)
npm run generate:tones  # regenerate synthetic RWR tones after editing rwr_signatures.json
npm run validate:data   # check src/data/*.json (ids, references, ranges, ratings)
npx expo install <pkg>  # always use this to add packages (SDK-compatible versions)
```

## Layout

- `app/` — routes (Expo Router): `(tabs)/` catalog, compare, trainer, settings; `aircraft/[id]`, `weapon/[id]`, `air-defense/[id]`
- `src/components/ui/` — HUD primitives (`HudText`, `HudButton`, `HudBadge`, `HudScreen`)
- `src/components/tactical/` — MFD/HUD widgets (`HudCard`, `RadarChart`, `DetectionBar`, `LoadoutMap`)
- `src/data/` — `schema.ts` (types), bundled JSON datasets, `index.ts` (typed accessors), `ratings.ts`, `validate.ts`
- `src/store/` — Zustand stores (`useAppStore`: units, language, persisted; `useCompareStore`: duel pair)
- `src/i18n/` — interface strings: `en.ts` defines the keys, `uk.ts` / `pl.ts` must match (checked by `npm test`); `useT()` returns the current language. First launch picks the device language when supported
- `src/utils/` — units, search, loadout and duel maths (`physicsCalc.ts`); dependency-free, unit-tested
- `src/monetization/` — AdMob (UMP consent, banner, rewarded) and RevenueCat; `*.web.ts` stubs keep the web preview working
- `src/trainer/`, `app/quiz/[mode].tsx` — trainer modes and quiz rounds
- `docs/` — Google Play release checklist, privacy policy and store listing drafts
- `src/theme/palette.js` — HUD color tokens shared by Tailwind (`hud-*` classes) and TS (`src/theme/hud.ts`)

The app is dark-only; Tailwind uses `darkMode: 'class'` (required by NativeWind when the color scheme is fixed).

## Data

All figures are approximate values from open sources; RCS and radar detection ranges are public estimates.
Ratings `speed`, `range`, `payload` and `stealth` are derived from specs (`src/data/ratings.ts`) and checked by
`npm run validate:data`; `agility` and `avionics` are editorial scores. Run the validator after every data edit.

## Duel model

`physicsCalc.ts` scales each radar's published-estimate range against a 3 m² target by the fourth root of the
opponent's frontal RCS: `R = R(3 m²) × (RCS / 3)^0.25`. "First shot" is the shorter of that detection range and
the longest air-to-air missile the aircraft carries. It deliberately ignores aspect, clutter, jamming, AWACS and
datalinks; the UI labels results as estimates.

## Monetization & release

Ads use Google's **test** ids until real ones are set (`app.json`, `src/monetization/config.ts`). Purchases need
`EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` at build time; without it the paywall reports "not configured" and, in dev
builds only, offers a "DEV: enable Pro" toggle. Native modules need a development build (`eas build --profile
development`), not Expo Go. See `docs/release-checklist.md`.
