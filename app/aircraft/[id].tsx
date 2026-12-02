import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { LoadoutMap, loadoutTypeColor } from '@/components/tactical/LoadoutMap';
import { RATING_AXIS_SHORT, RadarChart } from '@/components/tactical/RadarChart';
import { Chips, HudBadge, HudButton, HudCard, HudScreen, HudText, Segmented, StatRow } from '@/components/ui';
import { getAircraft, getWeapon, RATING_KEYS, weaponsFor, type Aircraft } from '@/data';
import { categoryLabel, generationLabel, weaponTypeLabel } from '@/data/labels';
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

  if (!a) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: 'NO TRACK' }} />
        <HudCard title="Unknown entry" tone="red">
          <HudText>No aircraft with id “{id}”.</HudText>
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
          <HudBadge label={categoryLabel[a.category]} tone="muted" />
          {a.generation !== 'UAV' && <HudBadge label={generationLabel(a.generation)} />}
          {a.sensors.radarType !== 'None' && <HudBadge label={a.sensors.radarType} tone="cyan" />}
          {!a.inService && <HudBadge label="Retired" tone="amber" />}
        </View>
      </View>

      <HudButton
        label="Compare in duel builder"
        variant="ghost"
        onPress={() => {
          setCompareA(a.id);
          router.navigate('/compare');
        }}
      />

      <Segmented
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'specs', label: 'Specs' },
          { value: 'loadout', label: 'Loadout' },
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
  return (
    <>
      <HudCard title="Summary">
        <HudText>{a.summary[lang]}</HudText>
      </HudCard>
      <HudCard title="Performance profile" meta="1–100">
        <View className="items-center">
          <RadarChart series={[{ ratings: a.ratings, color: HUD.primary, label: a.name }]} />
        </View>
        <View className="mt-2 flex-row flex-wrap justify-between gap-y-1">
          {RATING_KEYS.map((k) => (
            <View key={k} className="w-1/2 flex-row justify-between pr-4">
              <HudText variant="label">
                {RATING_AXIS_SHORT[k]} · {k}
              </HudText>
              <HudText variant="value" className="text-sm">
                {a.ratings[k]}
              </HudText>
            </View>
          ))}
        </View>
        <HudText variant="caption" className="mt-2">
          Speed, range, payload and stealth are derived from specs; agility and avionics are editorial estimates.
        </HudText>
      </HudCard>
      <HudCard title="Service history">
        <HudText>{a.combatHistory[lang]}</HudText>
      </HudCard>
    </>
  );
}

function Specs({ a }: { a: Aircraft }) {
  const units = useAppStore((s) => s.units);
  const setUnits = useAppStore((s) => s.setUnits);
  const s = a.specs;
  const u: UnitSystem = units;
  const na = 'n/a';

  return (
    <>
      <Segmented
        options={[
          { value: 'metric', label: 'Metric' },
          { value: 'imperial', label: 'Imperial' },
        ]}
        value={units}
        onChange={setUnits}
      />
      <HudCard title="General">
        <StatRow label="Manufacturer" value={a.manufacturer} />
        <StatRow label="Origin" value={a.originCountry} />
        <StatRow label="First flight" value={String(a.firstFlight)} />
        <StatRow label="Status" value={a.inService ? 'In service' : 'Retired'} />
        <StatRow label="Crew" value={s.crew === 0 ? 'Uncrewed' : String(s.crew)} />
      </HudCard>
      <HudCard title="Dimensions & weights">
        <StatRow label="Length" value={formatLength(s.lengthM, u)} />
        <StatRow label="Wingspan" value={formatLength(s.wingspanM, u)} />
        <StatRow label="Empty weight" value={formatMass(s.emptyWeightKg, u)} />
        <StatRow label="Max take-off" value={formatMass(s.maxTakeoffWeightKg, u)} />
        <StatRow label="Max payload" value={formatMass(a.maxPayloadKg, u)} />
      </HudCard>
      <HudCard title="Performance">
        <StatRow label="Max speed" value={`${formatMach(s.maxSpeedMach)} · ${formatSpeed(s.maxSpeedKmh, u)}`} />
        <StatRow label={a.category === 'uav_kamikaze' ? 'Range (one-way)' : 'Combat radius'} value={formatDistance(s.combatRadiusKm, u)} />
        <StatRow label="Ferry range" value={formatDistance(s.ferryRangeKm, u)} />
        <StatRow label="Service ceiling" value={formatAltitude(s.serviceCeilingM, u)} />
        <StatRow label="Thrust / weight" value={s.thrustToWeight ? s.thrustToWeight.toFixed(2) : na} />
        <StatRow label="G limit" value={s.gLimit} />
      </HudCard>
      <HudCard title="Sensors" tone="cyan">
        <StatRow label="Radar" value={a.sensors.radarName} />
        <StatRow label="Type" value={a.sensors.radarType} />
        <StatRow
          label="Detection vs 3 m²"
          value={a.sensors.detectionRangeVs3m2Km ? `~${formatDistance(a.sensors.detectionRangeVs3m2Km, u)}` : na}
        />
        <StatRow label="RCS (frontal)" value={`~${formatRcs(a.sensors.rcsSquareMeters)}`} />
        <StatRow label="IRST" value={a.sensors.hasIrst ? 'Yes' : 'No'} />
        <StatRow label="RWR symbol" value={a.sensors.rwrCode} />
        <HudText variant="caption" className="mt-2">
          RCS and detection ranges are rounded public estimates, not official figures.
        </HudText>
      </HudCard>
    </>
  );
}

function Loadout({ a }: { a: Aircraft }) {
  const units = useAppStore((s) => s.units);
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
      <HudCard title="Loadout" tone="amber">
        <HudText>
          No external hardpoints. Payload: {formatMass(a.maxPayloadKg, units)}
          {a.category === 'uav_kamikaze' ? ' (integral warhead)' : ' (mission sensors)'}.
        </HudText>
      </HudCard>
    );
  }

  return (
    <>
      {a.presetLoadouts.length > 0 ? (
        <Chips
          options={a.presetLoadouts.map((p, i) => ({ value: String(i), label: p.missionName }))}
          value={String(presetIdx)}
          onChange={(v) => {
            setPresetIdx(Number(v));
            setPylon(undefined);
          }}
        />
      ) : null}

      <HudCard title={preset ? preset.missionName : 'Hardpoints'} meta={`${a.hardpointsCount} PYLONS`}>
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
                    Pylon {pylon}: {selectedWeapon.name}
                  </HudText>
                  <Text className="font-mono text-hud-muted">›</Text>
                </Pressable>
              </Link>
            ) : (
              <HudText variant="caption">Pylon {pylon}: empty</HudText>
            )
          ) : (
            <HudText variant="caption">Tap a pylon to inspect it.</HudText>
          )}
        </View>

        <View className="mt-2 gap-1">
          <View className="flex-row justify-between">
            <HudText variant="label">Stores weight</HudText>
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
          <HudText variant="caption">Weapons only; excludes fuel tanks, pods and pylons.</HudText>
        </View>
      </HudCard>

      {summary.counts.length > 0 && (
        <HudCard title="Stores on this preset">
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

      <HudCard title="Compatible weapons in database" meta={groupDigits(compatible.length)}>
        {compatible.length === 0 ? (
          <HudText variant="caption">None of this aircraft’s weapons are in the database yet.</HudText>
        ) : (
          compatible.map((w) => (
            <Link key={w.id} href={{ pathname: '/weapon/[id]', params: { id: w.id } }} asChild>
              <Pressable accessibilityRole="link" className="flex-row items-center justify-between border-b border-hud-grid py-2">
                <HudText>{w.name}</HudText>
                <HudText variant="caption">{weaponTypeLabel[w.type]} ›</HudText>
              </Pressable>
            </Link>
          ))
        )}
      </HudCard>
    </>
  );
}
