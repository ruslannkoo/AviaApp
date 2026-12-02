import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import { PRO_ENTITLEMENT_ID, REVENUECAT_KEYS } from './config';

export type ProPackage = { id: string; title: string; price: string; kind: 'lifetime' | 'monthly' | 'other'; raw: PurchasesPackage };

const hasPro = (info: CustomerInfo) => PRO_ENTITLEMENT_ID in info.entitlements.active;

/** Configures RevenueCat if a key is present. Calls `onPro` now and on every change. */
export async function initPurchases(onPro: (isPro: boolean) => void): Promise<boolean> {
  const apiKey = Platform.OS === 'ios' ? REVENUECAT_KEYS.ios : REVENUECAT_KEYS.android;
  if (!apiKey) return false;
  try {
    Purchases.configure({ apiKey });
    Purchases.addCustomerInfoUpdateListener((info) => onPro(hasPro(info)));
    onPro(hasPro(await Purchases.getCustomerInfo()));
    return true;
  } catch {
    return false;
  }
}

export async function getProPackages(): Promise<ProPackage[]> {
  const offering = (await Purchases.getOfferings()).current;
  if (!offering) return [];
  return offering.availablePackages.map((p) => ({
    id: p.identifier,
    title: p.product.title,
    price: p.product.priceString,
    kind: p.packageType === 'LIFETIME' ? 'lifetime' : p.packageType === 'MONTHLY' ? 'monthly' : 'other',
    raw: p,
  }));
}

/** Returns true if Pro is active after the purchase; false if the user cancelled. */
export async function buyPackage(p: ProPackage): Promise<boolean> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(p.raw);
    return hasPro(customerInfo);
  } catch (e) {
    if ((e as { userCancelled?: boolean }).userCancelled) return false;
    throw e;
  }
}

export async function restorePurchases(): Promise<boolean> {
  return hasPro(await Purchases.restorePurchases());
}
