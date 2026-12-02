// Monetization configuration.
//
// AD UNITS: null → Google's official test units are used. Replace with real
// AdMob unit ids before release (and the app ids in app.json).
// REVENUECAT: public SDK keys come from EXPO_PUBLIC_REVENUECAT_* env vars at
// build time (set them in EAS environment variables). Without a key the app
// runs with purchases disabled.

export const AD_UNIT_IDS: { banner: string | null; rewarded: string | null } = {
  banner: null,
  rewarded: null,
};

export const PRO_ENTITLEMENT_ID = 'pro';

export const REVENUECAT_KEYS = {
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
};
