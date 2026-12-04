import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { PaywallModal } from '@/components/monetization/PaywallModal';
import { HudBadge, HudButton, HudCard, HudScreen, HudText } from '@/components/ui';
import { useT } from '@/i18n';
import { selectIsPro, selectTrainerUnlocked, useMonetization } from '@/store/useMonetization';
import { useTrainerStore } from '@/store/useTrainerStore';
import { TRAINER_MODES, type TrainerMode } from '@/trainer/modes';

export default function TrainerScreen() {
  const t = useT();
  const unlocked = useMonetization(selectTrainerUnlocked);
  const isPro = useMonetization(selectIsPro);
  const unlockToday = useMonetization((s) => s.unlockTrainerToday);
  const best = useTrainerStore((s) => s.best);
  const [paywall, setPaywall] = useState(false);

  const status = (m: TrainerMode) =>
    m.tier === 'pending'
      ? { badge: t.trainer.soon, tone: 'muted' as const, open: false }
      : m.tier === 'premium' && !unlocked
        ? { badge: t.trainer.locked, tone: 'amber' as const, open: false }
        : { badge: m.tier === 'premium' ? (isPro ? t.trainer.pro : t.trainer.unlockedToday) : t.trainer.free, tone: 'primary' as const, open: true };

  return (
    <HudScreen>
      {TRAINER_MODES.map((m) => {
        const s = status(m);
        const text: { title: string; description: string; pendingNote?: string } = t.trainer.modes[m.id];
        return (
          <HudCard key={m.id} title={text.title} tone={s.open ? 'primary' : m.tier === 'pending' ? 'cyan' : 'amber'} meta={best[m.id] ? t.trainer.best(best[m.id]!) : undefined}>
            <View className="mb-2 flex-row">
              <HudBadge label={s.badge} tone={s.tone} />
            </View>
            <HudText>{text.description}</HudText>
            {text.pendingNote && <HudText variant="caption" className="mt-1">{text.pendingNote}</HudText>}
            {s.open ? (
              <HudButton label={t.trainer.start} className="mt-3" onPress={() => router.push({ pathname: '/quiz/[mode]', params: { mode: m.id } })} />
            ) : m.tier === 'premium' ? (
              <HudButton label={t.trainer.unlock} variant="ghost" className="mt-3" onPress={() => setPaywall(true)} />
            ) : null}
          </HudCard>
        );
      })}
      <PaywallModal
        visible={paywall}
        onClose={() => setPaywall(false)}
        reason={t.trainer.paywallReason}
        reward={{ label: t.trainer.rewardLabel, onEarned: unlockToday }}
      />
    </HudScreen>
  );
}
