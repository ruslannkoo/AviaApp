import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { HudBadge, HudCard, HudScreen, HudText, StatRow } from '@/components/ui';
import { getAirDefense } from '@/data';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { formatAltitude, formatDistance } from '@/utils/units';

export default function AirDefenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const units = useAppStore((s) => s.units);
  const lang = useAppStore((s) => s.lang);
  const t = useT();
  const d = getAirDefense(id);

  if (!d) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: t.common.noTrack }} />
        <HudCard title={t.common.unknownEntry} tone="red">
          <HudText>{t.airDefense.notFound(id)}</HudText>
        </HudCard>
      </HudScreen>
    );
  }

  return (
    <HudScreen>
      <Stack.Screen options={{ title: d.name.toUpperCase() }} />
      <View className="gap-1">
        <HudText variant="title" className="text-lg">
          {d.name}
        </HudText>
        <HudText variant="caption">
          {[d.natoCode && `NATO: ${d.natoCode}`, d.manufacturer, d.originCountry].filter(Boolean).join(' · ')}
        </HudText>
        <View className="mt-1 flex-row gap-1">
          <HudBadge label={t.airDefenseType[d.type]} tone="amber" />
          {d.mobile && <HudBadge label={t.airDefense.mobile} tone="muted" />}
        </View>
      </View>

      <HudCard title={t.common.summary}>
        <HudText>{d.summary[lang]}</HudText>
      </HudCard>

      <HudCard title={t.common.characteristics} tone="amber">
        <StatRow label={t.common.radar} value={d.radarName} />
        <StatRow label={t.airDefense.detectionRange} value={`~${formatDistance(d.detectionRangeKm, units)}`} />
        <StatRow label={t.airDefense.engagementRange} value={`~${formatDistance(d.engagementRangeKm, units)}`} />
        <StatRow label={t.airDefense.maxAltitude} value={`~${formatAltitude(d.engagementAltitudeMaxM, units)}`} />
        <StatRow label={t.airDefense.interceptors} value={d.interceptors} />
        <StatRow label={t.common.inServiceSince} value={String(d.inServiceYear)} />
        <StatRow label={t.common.rwrSymbol} value={d.rwrCode} />
      </HudCard>
    </HudScreen>
  );
}
