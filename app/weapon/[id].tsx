import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { HudBadge, HudCard, HudScreen, HudText, StatRow } from '@/components/ui';
import { carriersOf, getWeapon } from '@/data';
import { categoryLabel, weaponTypeLabel } from '@/data/labels';
import { useAppStore } from '@/store/useAppStore';
import { formatDistance, formatLength, formatMass } from '@/utils/units';

export default function WeaponScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const units = useAppStore((s) => s.units);
  const lang = useAppStore((s) => s.lang);
  const w = getWeapon(id);

  if (!w) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: 'NO TRACK' }} />
        <HudCard title="Unknown entry" tone="red">
          <HudText>No weapon with id “{id}”.</HudText>
        </HudCard>
      </HudScreen>
    );
  }

  const carriers = carriersOf(w.id);

  return (
    <HudScreen>
      <Stack.Screen options={{ title: w.name.toUpperCase() }} />
      <View className="gap-1">
        <HudText variant="title" className="text-lg">
          {w.name}
        </HudText>
        <HudText variant="caption">
          {[w.natoCode && `NATO: ${w.natoCode}`, w.manufacturer, w.originCountry].filter(Boolean).join(' · ')}
        </HudText>
        <View className="mt-1 flex-row gap-1">
          <HudBadge label={weaponTypeLabel[w.type]} tone="cyan" />
        </View>
      </View>

      <HudCard title="Summary">
        <HudText>{w.summary[lang]}</HudText>
      </HudCard>

      <HudCard title="Characteristics">
        <StatRow label="Guidance" value={w.guidance} />
        <StatRow label="Max range" value={`~${formatDistance(w.rangeKm, units)}`} />
        <StatRow label="Speed" value={w.speedMach ? `M ${w.speedMach}` : 'Unpowered (glide)'} />
        <StatRow label="Weight" value={formatMass(w.weightKg, units)} />
        <StatRow label="Warhead" value={w.warheadKg ? formatMass(w.warheadKg, units) : 'Not disclosed'} />
        <StatRow label="Length" value={formatLength(w.lengthM, units)} />
        <StatRow label="In service since" value={String(w.inServiceYear)} />
      </HudCard>

      <HudCard title="Carriers in database" meta={String(carriers.length)}>
        {carriers.length === 0 ? (
          <HudText variant="caption">No carrier aircraft in the database yet.</HudText>
        ) : (
          carriers.map((a) => (
            <Link key={a.id} href={{ pathname: '/aircraft/[id]', params: { id: a.id } }} asChild>
              <Pressable accessibilityRole="link" className="flex-row items-center justify-between border-b border-hud-grid py-2">
                <HudText>{a.name}</HudText>
                <HudText variant="caption">{categoryLabel[a.category]} ›</HudText>
              </Pressable>
            </Link>
          ))
        )}
      </HudCard>
    </HudScreen>
  );
}
