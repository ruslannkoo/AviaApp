// Web preview: no store.
export type ProPackage = { id: string; title: string; price: string; kind: 'lifetime' | 'monthly' | 'other'; raw: unknown };
export async function initPurchases(_onPro: (isPro: boolean) => void): Promise<boolean> {
  return false;
}
export async function getProPackages(): Promise<ProPackage[]> {
  return [];
}
export async function buyPackage(_p: ProPackage): Promise<boolean> {
  return false;
}
export async function restorePurchases(): Promise<boolean> {
  return false;
}
