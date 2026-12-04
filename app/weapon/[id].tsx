import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { HudBadge, HudCard, HudScreen, HudText, StatRow } from '@/components/ui';
import { carriersOf, getWeapon } from '@/data';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { formatDistance, formatLength, formatMass } from '@/utils/units';

export default function WeaponScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const units = useAppStore((s) => s.units);
  const lang = useAppStore((s) => s.lang);
  const t = useT();
  const w = getWeapon(id);

  if (!w) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: t.common.noTrack }} />
        <HudCard title={t.common.unknownEntry} tone="red">
          <HudText>{t.weapon.notFound(id)}</HudText>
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
          <HudBadge label={t.weaponType[w.type]} tone="cyan" />
        </View>
      </View>

      <HudCard title={t.common.summary}>
        <HudText>{w.summary[lang]}</HudText>
      </HudCard>

      <HudCard title={t.common.characteristics}>
        <StatRow label={t.weapon.guidance} value={w.guidance} />
        <StatRow label={t.weapon.maxRange} value={`~${formatDistance(w.rangeKm, units)}`} />
        <StatRow label={t.weapon.speed} value={w.speedMach ? `M ${w.speedMach}` : t.weapon.unpowered} />
        <StatRow label={t.weapon.weight} value={formatMass(w.weightKg, units)} />
        <StatRow label={t.weapon.warhead} value={w.warheadKg ? formatMass(w.warheadKg, units) : t.weapon.notDisclosed} />
        <StatRow label={t.common.length} value={formatLength(w.lengthM, units)} />
        <StatRow label={t.common.inServiceSince} value={String(w.inServiceYear)} />
      </HudCard>

      <HudCard title={t.weapon.carriers} meta={String(carriers.length)}>
        {carriers.length === 0 ? (
          <HudText variant="caption">{t.weapon.noCarriers}</HudText>
        ) : (
          carriers.map((a) => (
            <Link key={a.id} href={{ pathname: '/aircraft/[id]', params: { id: a.id } }} asChild>
              <Pressable accessibilityRole="link" className="flex-row items-center justify-between border-b border-hud-grid py-2">
                <HudText>{a.name}</HudText>
                <HudText variant="caption">{t.category[a.category]} ›</HudText>
              </Pressable>
            </Link>
          ))
        )}
      </HudCard>
    </HudScreen>
  );
}
