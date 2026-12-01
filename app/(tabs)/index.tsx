import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';

import { EntryRow, type EntryRowProps } from '@/components/catalog/EntryRow';
import { AdBanner } from '@/components/monetization/AdBanner';
import { Chips, HudText, SearchField, Segmented, type SegmentedOption } from '@/components/ui';
import { aircraft, airDefense, weapons } from '@/data';
import { airDefenseTypeLabel, categoryLabel, generationLabel, weaponTypeLabel } from '@/data/labels';
import type { AirDefenseType, WeaponType } from '@/data/schema';
import { useAppStore } from '@/store/useAppStore';
import { formatDistance, formatMach } from '@/utils/units';
import { filterAircraft, filterAirDefense, filterWeapons, type AircraftFilter } from '@/utils/search';

type Section = 'aircraft' | 'weapons' | 'ad';

const SECTIONS: SegmentedOption<Section>[] = [
  { value: 'aircraft', label: 'Aircraft' },
  { value: 'weapons', label: 'Weapons' },
  { value: 'ad', label: 'Air defense' },
];

// Filters are shown only for categories that have entries in the dataset.
const AIRCRAFT_FILTERS: SegmentedOption<AircraftFilter>[] = [
  { value: 'all' as const, label: 'All' },
  ...([
    { value: 'fighter', label: 'Fighters' },
    { value: 'attack_bomber', label: 'Attack / bomber' },
    { value: 'awacs', label: 'AEW&C' },
    { value: 'uav', label: 'UAV' },
  ] as const).filter((f) => filterAircraft(aircraft, '', f.value).length > 0),
];

const WEAPON_FILTERS: SegmentedOption<WeaponType | 'all'>[] = [
  { value: 'all', label: 'All' },
  ...(Object.keys(weaponTypeLabel) as WeaponType[])
    .filter((t) => weapons.some((w) => w.type === t))
    .map((t) => ({ value: t, label: weaponTypeLabel[t] })),
];

const AD_FILTERS: SegmentedOption<AirDefenseType | 'all'>[] = [
  { value: 'all', label: 'All' },
  ...(Object.keys(airDefenseTypeLabel) as AirDefenseType[])
    .filter((t) => airDefense.some((d) => d.type === t))
    .map((t) => ({ value: t, label: airDefenseTypeLabel[t] })),
];

type Row = EntryRowProps & { key: string };

export default function CatalogScreen() {
  const units = useAppStore((s) => s.units);
  const [section, setSection] = useState<Section>('aircraft');
  const [query, setQuery] = useState('');
  const [acFilter, setAcFilter] = useState<AircraftFilter>('all');
  const [wFilter, setWFilter] = useState<WeaponType | 'all'>('all');
  const [adFilter, setAdFilter] = useState<AirDefenseType | 'all'>('all');

  const rows: Row[] = useMemo(() => {
    if (section === 'aircraft') {
      return filterAircraft(aircraft, query, acFilter).map((a) => ({
        key: a.id,
        href: { pathname: '/aircraft/[id]', params: { id: a.id } },
        title: a.name,
        subtitle: [a.natoCode, a.manufacturer, a.originCountry].filter(Boolean).join(' · '),
        badges: [
          { label: categoryLabel[a.category], tone: 'muted' as const },
          ...(a.generation === 'UAV' ? [] : [{ label: generationLabel(a.generation) }]),
        ],
        metric: formatMach(a.specs.maxSpeedMach),
        metricLabel: 'max',
      }));
    }
    if (section === 'weapons') {
      return filterWeapons(weapons, query, wFilter).map((w) => ({
        key: w.id,
        href: { pathname: '/weapon/[id]', params: { id: w.id } },
        title: w.name,
        subtitle: [w.natoCode, w.manufacturer, w.originCountry].filter(Boolean).join(' · '),
        badges: [{ label: weaponTypeLabel[w.type], tone: 'cyan' }],
        metric: formatDistance(w.rangeKm, units),
        metricLabel: 'range',
      }));
    }
    return filterAirDefense(airDefense, query, adFilter).map((d) => ({
      key: d.id,
      href: { pathname: '/air-defense/[id]', params: { id: d.id } },
      title: d.name,
      subtitle: [d.natoCode, d.manufacturer, d.originCountry].filter(Boolean).join(' · '),
      badges: [{ label: airDefenseTypeLabel[d.type], tone: 'amber' }],
      metric: formatDistance(d.engagementRangeKm, units),
      metricLabel: 'engage',
    }));
  }, [section, query, acFilter, wFilter, adFilter, units]);

  const header = (
    <View className="gap-3 pb-1">
      <SearchField value={query} onChangeText={setQuery} placeholder="Name, NATO code, maker…" />
      <Segmented options={SECTIONS} value={section} onChange={setSection} />
      {section === 'aircraft' && <Chips options={AIRCRAFT_FILTERS} value={acFilter} onChange={setAcFilter} />}
      {section === 'weapons' && <Chips options={WEAPON_FILTERS} value={wFilter} onChange={setWFilter} />}
      {section === 'ad' && <Chips options={AD_FILTERS} value={adFilter} onChange={setAdFilter} />}
      <HudText variant="label">
        {rows.length} {rows.length === 1 ? 'entry' : 'entries'}
      </HudText>
    </View>
  );

  return (
    <View className="flex-1 bg-hud-bg">
    <FlatList
      className="flex-1 bg-hud-bg"
      contentContainerClassName="gap-2 p-4"
      data={rows}
      keyExtractor={(r) => r.key}
      renderItem={({ item: { key: _key, ...row } }) => <EntryRow {...row} />}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <HudText variant="caption" className="py-8 text-center">
          No contacts match this search.
        </HudText>
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
    <AdBanner />
    </View>
  );
}
