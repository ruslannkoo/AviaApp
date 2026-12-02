import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, Share, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { AircraftPicker } from '@/components/compare/AircraftPicker';
import { PaywallModal } from '@/components/monetization/PaywallModal';
import { ShareCard } from '@/components/compare/ShareCard';
import { DetectionBar } from '@/components/tactical/DetectionBar';
import { RadarChart } from '@/components/tactical/RadarChart';
import { HudButton, HudCard, HudScreen, HudText } from '@/components/ui';
import { getAircraft, getWeapon, type Aircraft } from '@/data';
import { categoryLabel } from '@/data/labels';
import { useAppStore } from '@/store/useAppStore';
import { useCompareStore } from '@/store/useCompareStore';
import { selectIsPro, useMonetization } from '@/store/useMonetization';
import { HUD } from '@/theme/hud';
import { analyzeDuel, type DuelResult } from '@/utils/physicsCalc';
import { localDay, pairKey, remaining, rollover } from '@/utils/quota';
import {
  formatAltitude,
  formatDistance,
  formatMach,
  formatMass,
  formatRcs,
  type UnitSystem,
} from '@/utils/units';

const COLOR_A = HUD.cyan;
const COLOR_B = HUD.amber;

/** The default pair is a free demo and never consumes quota. */
const DEMO_PAIR = pairKey('f-16v', 'mig-29');

export default function CompareScreen() {
  const units = useAppStore((s) => s.units);
  const { a: idA, b: idB, setA, setB, swap } = useCompareStore();
  const [picking, setPicking] = useState<'a' | 'b' | null>(null);
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const isPro = useMonetization(selectIsPro);
  const quota = useMonetization((s) => s.quota);
  const requestCompare = useMonetization((s) => s.requestCompare);
  const rewardCompares = useMonetization((s) => s.rewardCompares);
  const [paywall, setPaywall] = useState(false);
  const key = pairKey(idA, idB);
  const today = useToday();
  const todayQuota = rollover(quota, today);
  const allowed = key === DEMO_PAIR || isPro || todayQuota.pairs.includes(key);
  const left = remaining(todayQuota);

  // A new pair consumes one free comparison as soon as it is shown (if any remain).
  useEffect(() => {
    if (!allowed && left > 0) requestCompare(key);
  }, [allowed, left, key, requestCompare]);

  const a = getAircraft(idA);
  const b = getAircraft(idB);
  if (!a || !b) return null;

  const duel = analyzeDuel(a, b, getWeapon);
  const lines = verdictLines(a, b, duel, units);

  const onShare = async () => {
    setSharing(true);
    try {
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: `${a.name} vs ${b.name}` });
        return;
      }
      await Share.share({ message: [`${a.name} vs ${b.name} — AeroForce DB`, ...lines].join('\n') });
    } catch {
      // User cancelled or sharing is unavailable; nothing to recover.
    } finally {
      setSharing(false);
    }
  };

  return (
    <HudScreen>
      <View className="flex-row items-stretch gap-2">
        <Slot side="A" color={COLOR_A} aircraft={a} onPress={() => setPicking('a')} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Swap aircraft"
          onPress={swap}
          className="justify-center border border-hud-border px-2 active:bg-hud-panelAlt">
          <Text className="font-mono text-hud-muted">⇄</Text>
        </Pressable>
        <Slot side="B" color={COLOR_B} aircraft={b} onPress={() => setPicking('b')} />
      </View>

      {!isPro && (
        <HudText variant="caption">
          {key === DEMO_PAIR ? 'Demo pair · free' : `Free comparisons left today: ${left}`}
        </HudText>
      )}

      {allowed ? (
        <>
      <HudCard title="Performance overlay" meta="1–100">
        <View className="items-center">
          <RadarChart
            series={[
              { ratings: a.ratings, color: COLOR_A, label: a.name },
              { ratings: b.ratings, color: COLOR_B, label: b.name },
            ]}
          />
        </View>
      </HudCard>

      <HudCard title="Radar & first shot" tone="cyan" meta="ESTIMATE">
        <DetectionBar
          lanes={[
            {
              label: `A → ${b.name}`,
              color: COLOR_A,
              detectKm: duel.a.detectsAtKm,
              missileKm: duel.a.missile?.rangeKm,
              format: (km) => formatDistance(Math.round(km), units),
            },
            {
              label: `B → ${a.name}`,
              color: COLOR_B,
              detectKm: duel.b.detectsAtKm,
              missileKm: duel.b.missile?.rangeKm,
              format: (km) => formatDistance(Math.round(km), units),
            },
          ]}
        />
        <View className="mt-3 gap-1">
          {lines.map((l) => (
            <HudText key={l}>{l}</HudText>
          ))}
        </View>
        <HudText variant="caption" className="mt-3">
          R = R(3 m²) × (RCS ÷ 3)^¼, using frontal RCS estimates. Ignores aspect, terrain, jamming, AWACS and datalinks —
          a teaching model, not a combat prediction.
        </HudText>
      </HudCard>

      <HudCard title="Head to head">
        <CompareRow label="Max speed" a={a.specs.maxSpeedMach} b={b.specs.maxSpeedMach} fmt={formatMach} />
        <CompareRow
          label="Combat radius"
          a={a.specs.combatRadiusKm}
          b={b.specs.combatRadiusKm}
          fmt={(v) => formatDistance(v, units)}
        />
        <CompareRow
          label="Ceiling"
          a={a.specs.serviceCeilingM}
          b={b.specs.serviceCeilingM}
          fmt={(v) => formatAltitude(v, units)}
        />
        <CompareRow
          label="Thrust / weight"
          a={a.specs.thrustToWeight}
          b={b.specs.thrustToWeight}
          fmt={(v) => (v ? v.toFixed(2) : 'n/a')}
        />
        <CompareRow label="Max payload" a={a.maxPayloadKg} b={b.maxPayloadKg} fmt={(v) => formatMass(v, units)} />
        <CompareRow
          label="Radar vs 3 m²"
          a={a.sensors.detectionRangeVs3m2Km}
          b={b.sensors.detectionRangeVs3m2Km}
          fmt={(v) => (v ? `~${formatDistance(v, units)}` : 'n/a')}
        />
        <CompareRow
          label="RCS (lower = better)"
          a={a.sensors.rcsSquareMeters}
          b={b.sensors.rcsSquareMeters}
          fmt={(v) => `~${formatRcs(v)}`}
          lowerIsBetter
        />
      </HudCard>

      <HudCard title="Share card">
        <View className="items-center">
          <ShareCard ref={cardRef} a={a} b={b} colorA={COLOR_A} colorB={COLOR_B} lines={lines} watermark={!isPro} />
        </View>
        <HudButton label={sharing ? 'Preparing…' : 'Share'} disabled={sharing} onPress={onShare} className="mt-3" />
      </HudCard>

        </>
      ) : (
        <HudCard title="Daily limit reached" tone="amber">
          <HudText>Free accounts can analyse 2 new pairs per day. Pairs you already opened today stay available.</HudText>
          <HudButton label="Unlock more" className="mt-3" onPress={() => setPaywall(true)} />
        </HudCard>
      )}

      <PaywallModal
        visible={paywall}
        onClose={() => setPaywall(false)}
        reason="Unlimited duel comparisons"
        reward={{ label: '+2 comparisons today', onEarned: rewardCompares }}
      />

      <AircraftPicker
        visible={picking !== null}
        title={picking === 'a' ? 'Select aircraft A' : 'Select aircraft B'}
        selectedId={picking === 'a' ? idA : idB}
        onClose={() => setPicking(null)}
        onPick={(id) => {
          if (picking === 'a') setA(id);
          else setB(id);
          setPicking(null);
        }}
      />
    </HudScreen>
  );
}

/** Today's local date, refreshed when the screen re-renders after midnight. */
function useToday() {
  const [today] = useState(() => localDay(new Date()));
  return today;
}

function Slot({
  side,
  color,
  aircraft,
  onPress,
}: {
  side: string;
  color: string;
  aircraft: Aircraft;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Aircraft ${side}: ${aircraft.name}. Change`}
      onPress={onPress}
      className="flex-1 border bg-hud-panel p-3 active:bg-hud-panelAlt"
      style={{ borderColor: color }}>
      <Text className="font-mono text-[10px] uppercase tracking-widest" style={{ color }}>
        {side} · change
      </Text>
      <Text numberOfLines={2} className="mt-1 font-mono text-sm text-hud-text">
        {aircraft.name}
      </Text>
      <Text numberOfLines={1} className="mt-0.5 text-[11px] text-hud-muted">
        {categoryLabel[aircraft.category]}
      </Text>
    </Pressable>
  );
}

function CompareRow({
  label,
  a,
  b,
  fmt,
  lowerIsBetter = false,
}: {
  label: string;
  a: number;
  b: number;
  fmt: (v: number) => string;
  lowerIsBetter?: boolean;
}) {
  // Zero means "not applicable" for these fields; never highlight it.
  const better = a === b || !a || !b ? null : (a > b) !== lowerIsBetter ? 'a' : 'b';
  return (
    <View className="border-b border-hud-grid py-1.5">
      <HudText variant="label" className="text-center">
        {label}
      </HudText>
      <View className="flex-row justify-between">
        <Text className="font-mono text-sm" style={{ color: better === 'a' ? COLOR_A : HUD.muted }}>
          {fmt(a)}
        </Text>
        <Text className="font-mono text-sm" style={{ color: better === 'b' ? COLOR_B : HUD.muted }}>
          {fmt(b)}
        </Text>
      </View>
    </View>
  );
}

function verdictLines(a: Aircraft, b: Aircraft, d: DuelResult, units: UnitSystem): string[] {
  const km = (v: number) => formatDistance(Math.round(v), units);
  const name = (s: 'a' | 'b') => (s === 'a' ? a.name : b.name);
  const out: string[] = [];

  if (d.firstLook === 'none') out.push('First look: neither side has an air-to-air radar.');
  else if (d.firstLook === 'tie') out.push('First look: even — both radars see the other at a similar range.');
  else {
    const margin = Math.abs(d.a.detectsAtKm - d.b.detectsAtKm);
    out.push(`First look: ${name(d.firstLook)}, about ${km(margin)} earlier.`);
  }

  if (d.firstShot === 'none') out.push('First shot: neither side carries a listed air-to-air missile.');
  else if (d.firstShot === 'tie') out.push('First shot: even.');
  else {
    const s = d[d.firstShot];
    out.push(`First shot: ${name(d.firstShot)} with ${s.missile?.name ?? 'missile'} at ~${km(s.firstShotKm)}.`);
  }
  return out;
}
