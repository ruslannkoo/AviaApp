import { useEffect, useState } from 'react';
import { Modal, View } from 'react-native';

import { HudButton, HudCard, HudText } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';

/** One-time acknowledgement shown on first launch (Google Play: educational context). */
export function DisclaimerModal() {
  const t = useT();
  const accepted = useAppStore((s) => s.disclaimerAccepted);
  const accept = useAppStore((s) => s.acceptDisclaimer);
  // Wait for persisted state to load so returning users never see a flash.
  const [hydrated, setHydrated] = useState(useAppStore.persist.hasHydrated());
  useEffect(() => useAppStore.persist.onFinishHydration(() => setHydrated(true)), []);

  return (
    <Modal visible={hydrated && !accepted} transparent animationType="fade">
      <View className="flex-1 justify-center bg-black/70 p-4">
        <HudCard title={t.disclaimer.title} tone="amber">
          <HudText>{t.disclaimer.text}</HudText>
          <HudButton label={t.disclaimer.accept} className="mt-4" onPress={accept} />
        </HudCard>
      </View>
    </Modal>
  );
}
