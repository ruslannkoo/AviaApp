import { useEffect, useState } from 'react';

import { PaywallModal } from '@/components/monetization/PaywallModal';
import { HudButton, HudCard, HudScreen, HudText, Segmented } from '@/components/ui';
import type { Lang } from '@/data/schema';
import { useT } from '@/i18n';
import { privacyOptionsRequired, showPrivacyOptions } from '@/monetization/ads';
import { useAppStore } from '@/store/useAppStore';
import { selectIsPro, useMonetization } from '@/store/useMonetization';
import type { UnitSystem } from '@/utils/units';

export default function SettingsScreen() {
  const { units, setUnits, lang, setLang } = useAppStore();
  const t = useT();
  const isPro = useMonetization(selectIsPro);
  const adsReady = useMonetization((s) => s.adsReady);
  const [paywall, setPaywall] = useState(false);
  const [privacyNeeded, setPrivacyNeeded] = useState(false);

  useEffect(() => {
    privacyOptionsRequired().then(setPrivacyNeeded);
  }, [adsReady]);

  return (
    <HudScreen>
      <HudCard
        title="AeroForce Pro"
        tone={isPro ? 'primary' : 'amber'}
        meta={isPro ? t.settings.proActive : t.settings.proFree}>
        <HudText>{isPro ? t.settings.proThanks : t.settings.proPitch}</HudText>
        {!isPro && <HudButton label={t.settings.goPro} className="mt-3" onPress={() => setPaywall(true)} />}
      </HudCard>
      <HudCard title={t.settings.language}>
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
          {t.settings.languageNote}
        </HudText>
      </HudCard>
      <HudCard title={t.settings.units}>
        <Segmented<UnitSystem>
          options={[
            { value: 'metric', label: t.common.metric },
            { value: 'imperial', label: t.common.imperial },
          ]}
          value={units}
          onChange={setUnits}
        />
        <HudText variant="caption" className="mt-2">
          {t.settings.unitsNote}
        </HudText>
      </HudCard>
      {privacyNeeded && (
        <HudCard title={t.settings.privacy}>
          <HudButton
            label={t.settings.adPrivacy}
            variant="ghost"
            onPress={() => showPrivacyOptions().catch(() => {})}
          />
        </HudCard>
      )}
      <HudCard title={t.settings.aboutData} tone="amber">
        <HudText>{t.disclaimer.text}</HudText>
      </HudCard>
      <PaywallModal visible={paywall} onClose={() => setPaywall(false)} reason={t.settings.upgrade} />
    </HudScreen>
  );
}
