import { HudCard, HudScreen, HudText, Segmented } from '@/components/ui';
import type { Lang } from '@/data/schema';
import { useAppStore } from '@/store/useAppStore';
import type { UnitSystem } from '@/utils/units';

export default function SettingsScreen() {
  const { units, setUnits, lang, setLang } = useAppStore();

  return (
    <HudScreen>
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
      <HudCard title="About the data" tone="amber">
        <HudText>
          Educational reference compiled from open sources. Figures are approximate; radar cross-sections and
          detection ranges are public estimates.
        </HudText>
      </HudCard>
    </HudScreen>
  );
}
