import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { HudBadge, HudCard, HudScreen, HudText, StatRow } from '@/components/ui';
import { getAirDefense } from '@/data';
import { airDefenseTypeLabel } from '@/data/labels';
import { useAppStore } from '@/store/useAppStore';
import { formatAltitude, formatDistance } from '@/utils/units';

export default function AirDefenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const units = useAppStore((s) => s.units);
  const lang = useAppStore((s) => s.lang);
  const d = getAirDefense(id);

  if (!d) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: 'NO TRACK' }} />
        <HudCard title="Unknown entry" tone="red">
          <HudText>No air defense system with id “{id}”.</HudText>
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
          <HudBadge label={airDefenseTypeLabel[d.type]} tone="amber" />
          {d.mobile && <HudBadge label="Mobile" tone="muted" />}
        </View>
      </View>

      <HudCard title="Summary">
        <HudText>{d.summary[lang]}</HudText>
      </HudCard>

      <HudCard title="Characteristics" tone="amber">
        <StatRow label="Radar" value={d.radarName} />
        <StatRow label="Detection range" value={`~${formatDistance(d.detectionRangeKm, units)}`} />
        <StatRow label="Engagement range" value={`~${formatDistance(d.engagementRangeKm, units)}`} />
        <StatRow label="Max altitude" value={`~${formatAltitude(d.engagementAltitudeMaxM, units)}`} />
        <StatRow label="Interceptors" value={d.interceptors} />
        <StatRow label="In service since" value={String(d.inServiceYear)} />
        <StatRow label="RWR symbol" value={d.rwrCode} />
      </HudCard>
    </HudScreen>
  );
}
