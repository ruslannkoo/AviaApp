import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { LoadoutMap, loadoutTypeColor } from '@/components/tactical/LoadoutMap';
import { RadarChart } from '@/components/tactical/RadarChart';
import { Chips, HudBadge, HudButton, HudCard, HudScreen, HudText, Segmented, StatRow } from '@/components/ui';
import { getAircraft, getWeapon, RATING_KEYS, weaponsFor, type Aircraft } from '@/data';
import { missionName, useT } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { useCompareStore } from '@/store/useCompareStore';
import { HUD } from '@/theme/hud';
import { summarizeLoadout } from '@/utils/loadout';
import {
  formatAltitude,
  formatDistance,
  formatLength,
  formatMach,
  formatMass,
  formatRcs,
  formatSpeed,
  groupDigits,
  type UnitSystem,
} from '@/utils/units';

type Tab = 'overview' | 'specs' | 'loadout';

export default function AircraftScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = getAircraft(id);
  const [tab, setTab] = useState<Tab>('overview');
  const setCompareA = useCompareStore((s) => s.setA);
  const t = useT();

  if (!a) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: t.common.noTrack }} />
        <HudCard title={t.common.unknownEntry} tone="red">
          <HudText>{t.aircraft.notFound(id)}</HudText>
        </HudCard>
      </HudScreen>
    );
  }

  return (
    <HudScreen>
      <Stack.Screen options={{ title: a.name.toUpperCase() }} />
      <View className="gap-1">
        <HudText variant="title" className="text-lg">
          {a.name}
        </HudText>
        <HudText variant="caption">
          {[a.natoCode && `NATO: ${a.natoCode}`, a.manufacturer, a.originCountry].filter(Boolean).join(' · ')}
        </HudText>
        <View className="mt-1 flex-row flex-wrap gap-1">
          <HudBadge label={t.category[a.category]} tone="muted" />
          {a.generation !== 'UAV' && <HudBadge label={t.generation(a.generation)} />}
          {a.sensors.radarType !== 'None' && <HudBadge label={a.sensors.radarType} tone="cyan" />}
          {!a.inService && <HudBadge label={t.aircraft.retired} tone="amber" />}
        </View>
      </View>

      <HudButton
        label={t.aircraft.compareInDuel}
        variant="ghost"
        onPress={() => {
          setCompareA(a.id);
          router.navigate('/compare');
        }}
      />

      <Segmented
        options={[
          { value: 'overview', label: t.aircraft.tabs.overview },
          { value: 'specs', label: t.aircraft.tabs.specs },
          { value: 'loadout', label: t.aircraft.tabs.loadout },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'overview' && <Overview a={a} />}
      {tab === 'specs' && <Specs a={a} />}
      {tab === 'loadout' && <Loadout a={a} />}
    </HudScreen>
  );
}

function Overview({ a }: { a: Aircraft }) {
  const lang = useAppStore((s) => s.lang);
  const t = useT();
  return (
    <>
      <HudCard title={t.common.summary}>
        <HudText>{a.summary[lang]}</HudText>
      </HudCard>
      <HudCard title={t.aircraft.performanceProfile} meta="1–100">
        <View className="items-center">
          <RadarChart series={[{ ratings: a.ratings, color: HUD.primary, label: a.name }]} />
        </View>
        <View className="mt-2 flex-row flex-wrap justify-between gap-y-1">
          {RATING_KEYS.map((k) => (
            <View key={k} className="w-1/2 flex-row justify-between pr-4">
              <HudText variant="label">
                {t.ratingShort[k]} · {t.ratingName[k]}
              </HudText>
              <HudText variant="value" className="text-sm">
                {a.ratings[k]}
              </HudText>
            </View>
          ))}
        </View>
        <HudText variant="caption" className="mt-2">
          {t.aircraft.ratingsNote}
        </HudText>
      </HudCard>
      <HudCard title={t.aircraft.serviceHistory}>
        <HudText>{a.combatHistory[lang]}</HudText>
      </HudCard>
    </>
  );
}

function Specs({ a }: { a: Aircraft }) {
  const units = useAppStore((s) => s.units);
  const setUnits = useAppStore((s) => s.setUnits);
  const t = useT();
  const s = a.specs;
  const u: UnitSystem = units;
  const na = t.common.na;

  return (
    <>
      <Segmented
        options={[
          { value: 'metric', label: t.common.metric },
          { value: 'imperial', label: t.common.imperial },
        ]}
        value={units}
        onChange={setUnits}
      />
      <HudCard title={t.aircraft.general}>
        <StatRow label={t.aircraft.manufacturer} value={a.manufacturer} />
        <StatRow label={t.common.origin} value={a.originCountry} />
        <StatRow label={t.common.firstFlight} value={String(a.firstFlight)} />
        <StatRow label={t.aircraft.status} value={a.inService ? t.aircraft.inService : t.aircraft.retired} />
        <StatRow label={t.aircraft.crew} value={s.crew === 0 ? t.aircraft.uncrewed : String(s.crew)} />
      </HudCard>
      <HudCard title={t.aircraft.dimensions}>
        <StatRow label={t.common.length} value={formatLength(s.lengthM, u)} />
        <StatRow label={t.common.wingspan} value={formatLength(s.wingspanM, u)} />
        <StatRow label={t.aircraft.emptyWeight} value={formatMass(s.emptyWeightKg, u)} />
        <StatRow label={t.aircraft.maxTakeoff} value={formatMass(s.maxTakeoffWeightKg, u)} />
        <StatRow label={t.common.maxPayload} value={formatMass(a.maxPayloadKg, u)} />
      </HudCard>
      <HudCard title={t.aircraft.performance}>
        <StatRow label={t.common.maxSpeed} value={`${formatMach(s.maxSpeedMach)} · ${formatSpeed(s.maxSpeedKmh, u)}`} />
        <StatRow label={a.category === 'uav_kamikaze' ? t.aircraft.rangeOneWay : t.common.combatRadius} value={formatDistance(s.combatRadiusKm, u)} />
        <StatRow label={t.aircraft.ferryRange} value={formatDistance(s.ferryRangeKm, u)} />
        <StatRow label={t.aircraft.serviceCeiling} value={formatAltitude(s.serviceCeilingM, u)} />
        <StatRow label={t.common.thrustWeight} value={s.thrustToWeight ? s.thrustToWeight.toFixed(2) : na} />
        <StatRow label={t.aircraft.gLimit} value={s.gLimit} />
      </HudCard>
      <HudCard title={t.aircraft.sensors} tone="cyan">
        <StatRow label={t.common.radar} value={a.sensors.radarName} />
        <StatRow label={t.common.type} value={a.sensors.radarType} />
        <StatRow
          label={t.aircraft.detectionVs3}
          value={a.sensors.detectionRangeVs3m2Km ? `~${formatDistance(a.sensors.detectionRangeVs3m2Km, u)}` : na}
        />
        <StatRow label={t.aircraft.rcsFrontal} value={`~${formatRcs(a.sensors.rcsSquareMeters)}`} />
        <StatRow label={t.aircraft.irst} value={a.sensors.hasIrst ? t.common.yes : t.common.no} />
        <StatRow label={t.common.rwrSymbol} value={a.sensors.rwrCode} />
        <HudText variant="caption" className="mt-2">
          {t.aircraft.sensorsNote}
        </HudText>
      </HudCard>
    </>
  );
}

function Loadout({ a }: { a: Aircraft }) {
  const units = useAppStore((s) => s.units);
  const t = useT();
  const [presetIdx, setPresetIdx] = useState(0);
  const [pylon, setPylon] = useState<number | undefined>();
  const preset = a.presetLoadouts[presetIdx];
  const pylons = preset?.pylons ?? {};
  const summary = summarizeLoadout(a, pylons, getWeapon);
  const pct = a.maxPayloadKg ? Math.min(100, (summary.totalKg / a.maxPayloadKg) * 100) : 0;
  const selectedWeapon = pylon && pylons[pylon] ? getWeapon(pylons[pylon]) : undefined;
  const compatible = weaponsFor(a);

  if (a.hardpointsCount === 0) {
    return (
      <HudCard title={t.aircraft.loadout} tone="amber">
        <HudText>{t.aircraft.noHardpoints(formatMass(a.maxPayloadKg, units), a.category === 'uav_kamikaze')}</HudText>
      </HudCard>
    );
  }

  return (
    <>
      {a.presetLoadouts.length > 0 ? (
        <Chips
          options={a.presetLoadouts.map((p, i) => ({ value: String(i), label: missionName(t, p.missionName) }))}
          value={String(presetIdx)}
          onChange={(v) => {
            setPresetIdx(Number(v));
            setPylon(undefined);
          }}
        />
      ) : null}

      <HudCard title={preset ? missionName(t, preset.missionName) : t.aircraft.hardpoints} meta={t.aircraft.pylonsMeta(a.hardpointsCount)}>
        <LoadoutMap
          hardpoints={a.hardpointsCount}
          pylons={pylons}
          getWeapon={getWeapon}
          selected={pylon}
          onSelect={(n) => setPylon((p) => (p === n ? undefined : n))}
        />
        <View className="mt-1 min-h-10 justify-center">
          {pylon ? (
            selectedWeapon ? (
              <Link href={{ pathname: '/weapon/[id]', params: { id: selectedWeapon.id } }} asChild>
                <Pressable accessibilityRole="link" className="flex-row items-center justify-between">
                  <HudText variant="value" className="text-sm">
                    {t.aircraft.pylonWith(pylon, selectedWeapon.name)}
                  </HudText>
                  <Text className="font-mono text-hud-muted">›</Text>
                </Pressable>
              </Link>
            ) : (
              <HudText variant="caption">{t.aircraft.pylonEmpty(pylon)}</HudText>
            )
          ) : (
            <HudText variant="caption">{t.aircraft.tapPylon}</HudText>
          )}
        </View>

        <View className="mt-2 gap-1">
          <View className="flex-row justify-between">
            <HudText variant="label">{t.aircraft.storesWeight}</HudText>
            <HudText variant="value" className={`text-sm ${summary.overweight ? 'text-hud-red' : ''}`}>
              {formatMass(summary.totalKg, units)} / {formatMass(a.maxPayloadKg, units)}
            </HudText>
          </View>
          <View className="h-2 border border-hud-border">
            <View
              className={summary.overweight ? 'h-full bg-hud-red' : 'h-full bg-hud-primary'}
              style={{ width: `${pct}%` }}
            />
          </View>
          <HudText variant="caption">{t.aircraft.storesNote}</HudText>
        </View>
      </HudCard>

      {summary.counts.length > 0 && (
        <HudCard title={t.aircraft.storesOnPreset}>
          {summary.counts.map(({ weaponId, count }) => {
            const w = getWeapon(weaponId);
            if (!w) return null;
            return (
              <Link key={weaponId} href={{ pathname: '/weapon/[id]', params: { id: w.id } }} asChild>
                <Pressable accessibilityRole="link" className="flex-row items-center justify-between border-b border-hud-grid py-2">
                  <View className="flex-row items-center gap-2">
                    <View className="h-3 w-3" style={{ backgroundColor: loadoutTypeColor[w.type] }} />
                    <HudText>{w.name}</HudText>
                  </View>
                  <HudText variant="value" className="text-sm">
                    × {count} · {formatMass(w.weightKg * count, units)}
                  </HudText>
                </Pressable>
              </Link>
            );
          })}
        </HudCard>
      )}

      <HudCard title={t.aircraft.compatibleWeapons} meta={groupDigits(compatible.length)}>
        {compatible.length === 0 ? (
          <HudText variant="caption">{t.aircraft.noCompatible}</HudText>
        ) : (
          compatible.map((w) => (
            <Link key={w.id} href={{ pathname: '/weapon/[id]', params: { id: w.id } }} asChild>
              <Pressable accessibilityRole="link" className="flex-row items-center justify-between border-b border-hud-grid py-2">
                <HudText>{w.name}</HudText>
                <HudText variant="caption">{t.weaponType[w.type]} ›</HudText>
              </Pressable>
            </Link>
          ))
        )}
      </HudCard>
    </>
  );
}
