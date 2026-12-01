import { useEffect, useState } from 'react';
import { Modal, View } from 'react-native';

import { HudButton, HudCard, HudText } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';

export const DISCLAIMER_TEXT =
  'AeroForce DB is an educational reference built from open, publicly available sources. Figures are approximate ' +
  'and some (radar cross-section, detection ranges) are public estimates. Duel results are a simplified teaching ' +
  'model, not a prediction of real engagements. The app contains no classified information and is not affiliated ' +
  'with any manufacturer, armed force or government.';

/** One-time acknowledgement shown on first launch (Google Play: educational context). */
export function DisclaimerModal() {
  const accepted = useAppStore((s) => s.disclaimerAccepted);
  const accept = useAppStore((s) => s.acceptDisclaimer);
  // Wait for persisted state to load so returning users never see a flash.
  const [hydrated, setHydrated] = useState(useAppStore.persist.hasHydrated());
  useEffect(() => useAppStore.persist.onFinishHydration(() => setHydrated(true)), []);

  return (
    <Modal visible={hydrated && !accepted} transparent animationType="fade">
      <View className="flex-1 justify-center bg-black/70 p-4">
        <HudCard title="Before you start" tone="amber">
          <HudText>{DISCLAIMER_TEXT}</HudText>
          <HudButton label="Understood" className="mt-4" onPress={accept} />
        </HudCard>
      </View>
    </Modal>
  );
}
