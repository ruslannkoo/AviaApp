import { useEffect, useState } from 'react';

import { DISCLAIMER_TEXT } from '@/components/DisclaimerModal';
import { PaywallModal } from '@/components/monetization/PaywallModal';
import { HudButton, HudCard, HudScreen, HudText, Segmented } from '@/components/ui';
import type { Lang } from '@/data/schema';
import { privacyOptionsRequired, showPrivacyOptions } from '@/monetization/ads';
import { useAppStore } from '@/store/useAppStore';
import { selectIsPro, useMonetization } from '@/store/useMonetization';
import type { UnitSystem } from '@/utils/units';

export default function SettingsScreen() {
  const { units, setUnits, lang, setLang } = useAppStore();
  const isPro = useMonetization(selectIsPro);
  const adsReady = useMonetization((s) => s.adsReady);
  const [paywall, setPaywall] = useState(false);
  const [privacyNeeded, setPrivacyNeeded] = useState(false);

  useEffect(() => {
    privacyOptionsRequired().then(setPrivacyNeeded);
  }, [adsReady]);

  return (
    <HudScreen>
      <HudCard title="AeroForce Pro" tone={isPro ? 'primary' : 'amber'} meta={isPro ? 'ACTIVE' : 'FREE'}>
        <HudText>
          {isPro
            ? 'Thank you! Ads are off and every feature is unlocked.'
            : 'Remove ads, unlimited comparisons, all trainer modes and clean share cards.'}
        </HudText>
        {!isPro && <HudButton label="Go Pro" className="mt-3" onPress={() => setPaywall(true)} />}
      </HudCard>
      <HudCard title="Units">
        <Segmented<UnitSystem>
          options={[
            { value: 'metric', label: 'Metric' },
            { value: 'imperial', label: 'Imperial' },
          ]}
          value={units}
          onChange={setUnits}
        />
        <HudText variant="caption" className="mt-2">
          Metric: km, m, kg · Imperial: mi, ft, lb
        </HudText>
      </HudCard>
      <HudCard title="Content language">
        <Segmented<Lang>
          options={[
            { value: 'en', label: 'English' },
            { value: 'uk', label: 'Українська' },
            { value: 'pl', label: 'Polski' },
          ]}
          value={lang}
          onChange={setLang}
        />
        <HudText variant="caption" className="mt-2">
          Applies to descriptions and service history. Interface translation comes later.
        </HudText>
      </HudCard>
      {privacyNeeded && (
        <HudCard title="Privacy">
          <HudButton label="Ad privacy choices" variant="ghost" onPress={() => showPrivacyOptions().catch(() => {})} />
        </HudCard>
      )}
      <HudCard title="About the data" tone="amber">
        <HudText>{DISCLAIMER_TEXT}</HudText>
      </HudCard>
      <PaywallModal visible={paywall} onClose={() => setPaywall(false)} reason="Upgrade to Pro" />
    </HudScreen>
  );
}
