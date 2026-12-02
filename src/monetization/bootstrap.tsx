import { useEffect } from 'react';

import { useAppStore } from '@/store/useAppStore';
import { useMonetization } from '@/store/useMonetization';

import { initAds } from './ads';
import { initPurchases } from './purchases';

/** Starts the ads SDK (after consent) and RevenueCat once per app launch. */
export function MonetizationBootstrap() {
  const disclaimerAccepted = useAppStore((s) => s.disclaimerAccepted);

  useEffect(() => {
    const m = useMonetization.getState();
    initPurchases((pro) => useMonetization.getState().setPro(pro)).then(m.setPurchasesReady);
  }, []);

  // Show the UMP consent form only after the first-launch disclaimer is dismissed.
  useEffect(() => {
    if (!disclaimerAccepted) return;
    initAds().then(useMonetization.getState().setAdsReady);
  }, [disclaimerAccepted]);

  return null;
}
