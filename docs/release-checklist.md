# Google Play release checklist

Status legend: ☐ to do · ☑ done in code

## 1. Replace test configuration
- ☐ AdMob: create the app and two ad units (anchored adaptive banner, rewarded).
  - `app.json` → `react-native-google-mobile-ads.androidAppId` (and `iosAppId`): replace Google's **test** app ids.
  - `src/monetization/config.ts` → `AD_UNIT_IDS.banner` / `.rewarded`: set real unit ids (null = test units).
  - Never tap your own live ads; add your phone as a test device in AdMob while testing.
- ☐ AdMob → Privacy & messaging: publish a **GDPR consent message** (required for EEA/UK users; the app already
  runs the UMP flow via `AdsConsent.gatherConsent()` after the first-launch disclaimer).
- ☐ RevenueCat:
  - Project + Google Play app, link the Play service account.
  - Entitlement id **`pro`** (must match `PRO_ENTITLEMENT_ID`).
  - Products in Play Console: one-time `pro_lifetime` (~$4.99) and subscription `pro_monthly` (~$1.99/month).
  - Offering `default` with Lifetime + Monthly packages.
  - Put the public Android SDK key (`goog_…`) in EAS: `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` (environment
    variable for the `production` and `preview` profiles). Without it the paywall shows "not configured".

## 2. Build
- ☑ App id `com.aeroforcedb.app`, `versionCode` managed remotely by EAS (`autoIncrement`); EAS project `@bartlfs-team/aeroforce-db`.
- ☑ Upload keystore generated and stored by EAS (Expo servers) — back it up: `eas credentials`.
- ☑ Unneeded permissions blocked (microphone, overlay, storage, foreground service).
- ☐ `npx eas-cli@latest build --profile preview --platform android` → APK for your own device check.
- ☐ `npx eas-cli@latest build --profile production --platform android` → `.aab`.
- Native modules (ads, purchases, audio, view-shot) do **not** run in Expo Go — use a development build
  (`--profile development`, includes `expo-dev-client`).

## 3. Play Console setup
- ☐ Store listing (texts in `docs/store-listing.md`), 512×512 icon, 1024×500 feature graphic,
  2–8 phone screenshots. Only renders/schematics — no imagery of strikes, damage or casualties.
- ☐ Privacy policy URL (host `docs/privacy-policy.md`, e.g. GitHub Pages) — required because of ads.
- ☐ App content:
  - Ads: **Yes, contains ads**.
  - Content rating (IARC): reference/educational; depicts military equipment, no violence, no gambling,
    no user-generated content, no user interaction.
  - Target audience: 13+ (recommended 16+/18+ to avoid Families policy requirements for ads).
  - Data safety: collected by AdMob SDK — **Device or other IDs** (advertising ID), **App interactions**,
    **Diagnostics**; purpose Advertising/Analytics; shared with Google. RevenueCat — **Purchase history**,
    app-generated user ID; purpose App functionality. Data encrypted in transit; no account deletion
    needed (no accounts).
  - Advertising ID declaration: **Yes** (the ads SDK adds `AD_ID`).
  - Government apps: No. News app: No.
- ☐ Avoid naming current conflicts in the title, short/long description and tags.

## 4. Closed testing (new personal developer accounts)
- ☐ Create a **Closed testing** track, upload the `.aab`.
- ☐ Add at least **12 testers** (Google Group or email list) who opt in and keep the app installed for
  **14 consecutive days**.
- ☐ Collect feedback; ship fixes as new builds on the same track.
- ☐ After 14 days, apply for production access in Play Console.

## 5. Before every release
- `npm run typecheck && npm run lint && npm test && npm run validate:data`
- Re-check numbers flagged as estimates; update `docs/store-listing.md` "What's new".
