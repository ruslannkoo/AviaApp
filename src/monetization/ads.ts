import { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, MobileAds } from 'react-native-google-mobile-ads';

/**
 * Collects UMP consent (GDPR/EEA) and initialises the Mobile Ads SDK.
 * Returns whether ads may be requested.
 */
export async function initAds(): Promise<boolean> {
  let canRequestAds = false;
  try {
    canRequestAds = (await AdsConsent.gatherConsent()).canRequestAds;
  } catch {
    // Form failed to load (offline etc.): fall back to consent obtained earlier.
    try {
      canRequestAds = (await AdsConsent.getConsentInfo()).canRequestAds;
    } catch {
      canRequestAds = false;
    }
  }
  if (!canRequestAds) return false;
  try {
    await MobileAds().initialize();
    return true;
  } catch {
    return false;
  }
}

export async function privacyOptionsRequired(): Promise<boolean> {
  try {
    const info = await AdsConsent.getConsentInfo();
    return info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  } catch {
    return false;
  }
}

export async function showPrivacyOptions(): Promise<void> {
  await AdsConsent.showPrivacyOptionsForm();
}
