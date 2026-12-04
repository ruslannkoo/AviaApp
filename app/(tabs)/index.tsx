import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';

import { EntryRow, type EntryRowProps } from '@/components/catalog/EntryRow';
import { AdBanner } from '@/components/monetization/AdBanner';
import { Chips, HudText, SearchField, Segmented, type SegmentedOption } from '@/components/ui';
import { aircraft, airDefense, weapons } from '@/data';
import type { AirDefenseType, WeaponType } from '@/data/schema';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { formatDistance, formatMach } from '@/utils/units';
import { filterAircraft, filterAirDefense, filterWeapons, type AircraftFilter } from '@/utils/search';

type Section = 'aircraft' | 'weapons' | 'ad';

// Filters are shown only for categories that have entries in the dataset.
const AIRCRAFT_FILTER_KEYS = (['fighter', 'attack_bomber', 'awacs', 'uav'] as const).filter(
  (f) => filterAircraft(aircraft, '', f).length > 0,
);
const WEAPON_TYPES = (['aam', 'agm', 'cruise', 'arm', 'guided_bomb'] as const satisfies readonly WeaponType[]).filter((t) =>
  weapons.some((w) => w.type === t),
);
const AD_TYPES = (['long_range', 'medium_range', 'short_range', 'spaag'] as const satisfies readonly AirDefenseType[]).filter(
  (t) => airDefense.some((d) => d.type === t),
);

type Row = EntryRowProps & { key: string };

export default function CatalogScreen() {
  const units = useAppStore((s) => s.units);
  const t = useT();
  const [section, setSection] = useState<Section>('aircraft');
  const [query, setQuery] = useState('');
  const [acFilter, setAcFilter] = useState<AircraftFilter>('all');
  const [wFilter, setWFilter] = useState<WeaponType | 'all'>('all');
  const [adFilter, setAdFilter] = useState<AirDefenseType | 'all'>('all');

  const sections: SegmentedOption<Section>[] = [
    { value: 'aircraft', label: t.catalog.sections.aircraft },
    { value: 'weapons', label: t.catalog.sections.weapons },
    { value: 'ad', label: t.catalog.sections.ad },
  ];
  const acFilters: SegmentedOption<AircraftFilter>[] = [
    { value: 'all', label: t.catalog.filters.all },
    ...AIRCRAFT_FILTER_KEYS.map((f) => ({ value: f, label: t.catalog.filters[f] })),
  ];
  const wFilters: SegmentedOption<WeaponType | 'all'>[] = [
    { value: 'all', label: t.catalog.filters.all },
    ...WEAPON_TYPES.map((w) => ({ value: w, label: t.weaponType[w] })),
  ];
  const adFilters: SegmentedOption<AirDefenseType | 'all'>[] = [
    { value: 'all', label: t.catalog.filters.all },
    ...AD_TYPES.map((d) => ({ value: d, label: t.airDefenseType[d] })),
  ];

  const rows: Row[] = useMemo(() => {
    if (section === 'aircraft') {
      return filterAircraft(aircraft, query, acFilter).map((a) => ({
        key: a.id,
        href: { pathname: '/aircraft/[id]', params: { id: a.id } },
        title: a.name,
        subtitle: [a.natoCode, a.manufacturer, a.originCountry].filter(Boolean).join(' · '),
        badges: [
          { label: t.category[a.category], tone: 'muted' as const },
          ...(a.generation === 'UAV' ? [] : [{ label: t.generation(a.generation) }]),
        ],
        metric: formatMach(a.specs.maxSpeedMach),
        metricLabel: t.catalog.metricMax,
      }));
    }
    if (section === 'weapons') {
      return filterWeapons(weapons, query, wFilter).map((w) => ({
        key: w.id,
        href: { pathname: '/weapon/[id]', params: { id: w.id } },
        title: w.name,
        subtitle: [w.natoCode, w.manufacturer, w.originCountry].filter(Boolean).join(' · '),
        badges: [{ label: t.weaponType[w.type], tone: 'cyan' }],
        metric: formatDistance(w.rangeKm, units),
        metricLabel: t.catalog.metricRange,
      }));
    }
    return filterAirDefense(airDefense, query, adFilter).map((d) => ({
      key: d.id,
      href: { pathname: '/air-defense/[id]', params: { id: d.id } },
      title: d.name,
      subtitle: [d.natoCode, d.manufacturer, d.originCountry].filter(Boolean).join(' · '),
      badges: [{ label: t.airDefenseType[d.type], tone: 'amber' }],
      metric: formatDistance(d.engagementRangeKm, units),
      metricLabel: t.catalog.metricEngage,
    }));
  }, [section, query, acFilter, wFilter, adFilter, units, t]);

  const header = (
    <View className="gap-3 pb-1">
      <SearchField value={query} onChangeText={setQuery} placeholder={t.catalog.searchPlaceholder} />
      <Segmented options={sections} value={section} onChange={setSection} />
      {section === 'aircraft' && <Chips options={acFilters} value={acFilter} onChange={setAcFilter} />}
      {section === 'weapons' && <Chips options={wFilters} value={wFilter} onChange={setWFilter} />}
      {section === 'ad' && <Chips options={adFilters} value={adFilter} onChange={setAdFilter} />}
      <HudText variant="label">
        {t.catalog.entries(rows.length)}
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
          {t.catalog.empty}
        </HudText>
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
    <AdBanner />
    </View>
  );
}
