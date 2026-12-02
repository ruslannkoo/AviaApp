import { View } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

import { AD_UNIT_IDS } from '@/monetization/config';
import { selectIsPro, useMonetization } from '@/store/useMonetization';

/** Anchored adaptive banner for free users; renders nothing for Pro or without consent. */
export function AdBanner() {
  const isPro = useMonetization(selectIsPro);
  const adsReady = useMonetization((s) => s.adsReady);
  if (isPro || !adsReady) return null;
  return (
    <View className="items-center border-t border-hud-border bg-hud-bg">
      <BannerAd unitId={AD_UNIT_IDS.banner ?? TestIds.ADAPTIVE_BANNER} size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER} />
    </View>
  );
}
