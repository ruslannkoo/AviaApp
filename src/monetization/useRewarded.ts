import { useEffect, useRef } from 'react';
import { TestIds, useRewardedAd } from 'react-native-google-mobile-ads';

import { useMonetization } from '@/store/useMonetization';

import { AD_UNIT_IDS } from './config';

/**
 * Loads a rewarded ad once ads are ready. `onReward` fires once per earned
 * reward. `available` is false while loading, after no-fill, or without consent.
 */
export function useRewarded(onReward: () => void) {
  const adsReady = useMonetization((s) => s.adsReady);
  const ad = useRewardedAd({ adUnitId: AD_UNIT_IDS.rewarded ?? TestIds.REWARDED, autoLoad: adsReady });
  const rewardedRef = useRef(false);

  useEffect(() => {
    if (ad.earnedReward && !rewardedRef.current) {
      rewardedRef.current = true;
      onReward();
    }
  }, [ad.earnedReward, onReward]);

  useEffect(() => {
    if (ad.status === 'closed') {
      rewardedRef.current = false;
      ad.load();
    }
  }, [ad.status, ad]);

  return { available: ad.status === 'loaded', loading: ad.status === 'loading', show: () => ad.show() };
}
