import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HudButton, HudCard, HudText } from '@/components/ui';
import { useT } from '@/i18n';
import { buyPackage, getProPackages, restorePurchases, type ProPackage } from '@/monetization/purchases';
import { useRewarded } from '@/monetization/useRewarded';
import { useMonetization } from '@/store/useMonetization';
import { HUD } from '@/theme/hud';

export interface PaywallProps {
  visible: boolean;
  onClose: () => void;
  /** Why the paywall opened; shown as the heading. */
  reason: string;
  /** Optional rewarded-ad alternative (e.g. "+2 comparisons"). */
  reward?: { label: string; onEarned: () => void };
}

export function PaywallModal({ visible, onClose: close, reason, reward }: PaywallProps) {
  const t = useT();
  const purchasesReady = useMonetization((s) => s.purchasesReady);
  const setPro = useMonetization((s) => s.setPro);
  const devPro = useMonetization((s) => s.devPro);
  const setDevPro = useMonetization((s) => s.setDevPro);
  const [packages, setPackages] = useState<ProPackage[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const onClose = () => {
    setMessage(null);
    close();
  };

  const rewarded = useRewarded(() => {
    reward?.onEarned();
    onClose();
  });

  useEffect(() => {
    if (!visible || !purchasesReady) return;
    getProPackages()
      .then(setPackages)
      .catch(() => setPackages([]));
  }, [visible, purchasesReady]);

  const run = async (fn: () => Promise<boolean>, failText: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const pro = await fn();
      if (pro) {
        setPro(true);
        onClose();
      } else setMessage(failText);
    } catch {
      setMessage(t.paywall.storeError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} transparent>
      <View className="flex-1 justify-end bg-black/60">
        <SafeAreaView edges={['bottom']} className="max-h-[90%] border-t border-hud-primary bg-hud-bg">
          <ScrollView contentContainerClassName="gap-3 p-4">
            <HudText variant="title" className="text-base">
              {reason}
            </HudText>

            <HudCard title="AeroForce Pro">
              {t.paywall.benefits.map((b) => (
                <HudText key={b}>▸ {b}</HudText>
              ))}
            </HudCard>

            {purchasesReady ? (
              packages === null ? (
                <ActivityIndicator color={HUD.primary} />
              ) : packages.length === 0 ? (
                <HudText variant="caption">{t.paywall.noProducts}</HudText>
              ) : (
                packages.map((p) => (
                  <HudButton
                    key={p.id}
                    disabled={busy}
                    label={`${p.kind === 'lifetime' ? t.paywall.lifetime : p.kind === 'monthly' ? t.paywall.monthly : p.title} · ${p.price}`}
                    onPress={() => run(() => buyPackage(p), t.paywall.notCompleted)}
                  />
                ))
              )
            ) : (
              <HudText variant="caption">{t.paywall.notConfigured}</HudText>
            )}

            {reward && (
              <HudButton
                variant="ghost"
                disabled={!rewarded.available || busy}
                label={rewarded.available ? t.paywall.watchAd(reward.label) : rewarded.loading ? t.paywall.loadingAd : t.paywall.noAd}
                onPress={rewarded.show}
              />
            )}

            {purchasesReady && (
              <HudButton
                variant="ghost"
                disabled={busy}
                label={t.paywall.restore}
                onPress={() => run(restorePurchases, t.paywall.noPrevious)}
              />
            )}

            {__DEV__ && (
              <HudButton
                variant="danger"
                label={devPro ? 'DEV: disable Pro' : 'DEV: enable Pro'}
                onPress={() => {
                  setDevPro(!devPro);
                  onClose();
                }}
              />
            )}

            {message && <HudText className="text-hud-amber">{message}</HudText>}
            <HudButton variant="ghost" label={t.paywall.notNow} onPress={onClose} />
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
