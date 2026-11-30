# AeroForce DB

Offline military aviation encyclopedia & tactical analyzer (Android / Google Play).

Stack: Expo SDK 58 · Expo Router · TypeScript (strict) · NativeWind 4 (Tailwind 3.4) · react-native-svg · Zustand · EAS Build.

## Commands

```bash
npm install
npx expo start          # dev server (Expo Go / dev build)
npm run typecheck       # tsc --noEmit
npm run lint            # expo lint
npx expo install <pkg>  # always use this to add packages (SDK-compatible versions)
```

## Layout

- `app/` — routes (Expo Router): `(tabs)/` catalog, compare, trainer, settings
- `src/components/ui/` — HUD primitives (`HudText`, `HudButton`, `HudBadge`, `HudScreen`)
- `src/components/tactical/` — MFD/HUD widgets (`HudCard`, later `RadarChart`, `DetectionBar`, `LoadoutMap`)
- `src/theme/palette.js` — HUD color tokens shared by Tailwind (`hud-*` classes) and TS (`src/theme/hud.ts`)

The app is dark-only; Tailwind uses `darkMode: 'class'` (required by NativeWind when the color scheme is fixed).
