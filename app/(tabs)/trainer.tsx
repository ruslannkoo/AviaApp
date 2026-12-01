import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { PaywallModal } from '@/components/monetization/PaywallModal';
import { HudBadge, HudButton, HudCard, HudScreen, HudText } from '@/components/ui';
import { selectIsPro, selectTrainerUnlocked, useMonetization } from '@/store/useMonetization';
import { useTrainerStore } from '@/store/useTrainerStore';
import { TRAINER_MODES, type TrainerMode } from '@/trainer/modes';

export default function TrainerScreen() {
  const unlocked = useMonetization(selectTrainerUnlocked);
  const isPro = useMonetization(selectIsPro);
  const unlockToday = useMonetization((s) => s.unlockTrainerToday);
  const best = useTrainerStore((s) => s.best);
  const [paywall, setPaywall] = useState(false);

  const status = (m: TrainerMode) =>
    m.tier === 'pending'
      ? { badge: 'Soon', tone: 'muted' as const, open: false }
      : m.tier === 'premium' && !unlocked
        ? { badge: 'Locked', tone: 'amber' as const, open: false }
        : { badge: m.tier === 'premium' ? (isPro ? 'Pro' : 'Unlocked today') : 'Free', tone: 'primary' as const, open: true };

  return (
    <HudScreen>
      {TRAINER_MODES.map((m) => {
        const s = status(m);
        return (
          <HudCard key={m.id} title={m.title} tone={s.open ? 'primary' : m.tier === 'pending' ? 'cyan' : 'amber'} meta={best[m.id] ? `BEST ${best[m.id]}` : undefined}>
            <View className="mb-2 flex-row">
              <HudBadge label={s.badge} tone={s.tone} />
            </View>
            <HudText>{m.description}</HudText>
            {m.pendingNote && <HudText variant="caption" className="mt-1">{m.pendingNote}</HudText>}
            {s.open ? (
              <HudButton label="Start" className="mt-3" onPress={() => router.push({ pathname: '/quiz/[mode]', params: { mode: m.id } })} />
            ) : m.tier === 'premium' ? (
              <HudButton label="Unlock" variant="ghost" className="mt-3" onPress={() => setPaywall(true)} />
            ) : null}
          </HudCard>
        );
      })}
      <PaywallModal
        visible={paywall}
        onClose={() => setPaywall(false)}
        reason="Unlock all trainer modes"
        reward={{ label: 'unlock for today', onEarned: unlockToday }}
      />
    </HudScreen>
  );
}
