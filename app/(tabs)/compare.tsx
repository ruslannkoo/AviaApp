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
import { useT, type Strings } from '@/i18n';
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
  const t = useT();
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
  const lines = verdictLines(a, b, duel, units, t);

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
        <Slot side="A" color={COLOR_A} aircraft={a} t={t} onPress={() => setPicking('a')} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.compare.swap}
          onPress={swap}
          className="justify-center border border-hud-border px-2 active:bg-hud-panelAlt">
          <Text className="font-mono text-hud-muted">⇄</Text>
        </Pressable>
        <Slot side="B" color={COLOR_B} aircraft={b} t={t} onPress={() => setPicking('b')} />
      </View>

      {!isPro && (
        <HudText variant="caption">
          {key === DEMO_PAIR ? t.compare.demoPair : t.compare.freeLeft(left)}
        </HudText>
      )}

      {allowed ? (
        <>
      <HudCard title={t.compare.performanceOverlay} meta="1–100">
        <View className="items-center">
          <RadarChart
            series={[
              { ratings: a.ratings, color: COLOR_A, label: a.name },
              { ratings: b.ratings, color: COLOR_B, label: b.name },
            ]}
          />
        </View>
      </HudCard>

      <HudCard title={t.compare.radarFirstShot} tone="cyan" meta={t.common.estimate}>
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
          {t.compare.modelNote}
        </HudText>
      </HudCard>

      <HudCard title={t.compare.headToHead}>
        <CompareRow label={t.common.maxSpeed} a={a.specs.maxSpeedMach} b={b.specs.maxSpeedMach} fmt={formatMach} />
        <CompareRow
          label={t.common.combatRadius}
          a={a.specs.combatRadiusKm}
          b={b.specs.combatRadiusKm}
          fmt={(v) => formatDistance(v, units)}
        />
        <CompareRow
          label={t.compare.ceiling}
          a={a.specs.serviceCeilingM}
          b={b.specs.serviceCeilingM}
          fmt={(v) => formatAltitude(v, units)}
        />
        <CompareRow
          label={t.common.thrustWeight}
          a={a.specs.thrustToWeight}
          b={b.specs.thrustToWeight}
          fmt={(v) => (v ? v.toFixed(2) : t.common.na)}
        />
        <CompareRow label={t.common.maxPayload} a={a.maxPayloadKg} b={b.maxPayloadKg} fmt={(v) => formatMass(v, units)} />
        <CompareRow
          label={t.compare.radarVs3}
          a={a.sensors.detectionRangeVs3m2Km}
          b={b.sensors.detectionRangeVs3m2Km}
          fmt={(v) => (v ? `~${formatDistance(v, units)}` : t.common.na)}
        />
        <CompareRow
          label={t.compare.rcsLowerBetter}
          a={a.sensors.rcsSquareMeters}
          b={b.sensors.rcsSquareMeters}
          fmt={(v) => `~${formatRcs(v)}`}
          lowerIsBetter
        />
      </HudCard>

      <HudCard title={t.compare.shareCard}>
        <View className="items-center">
          <ShareCard ref={cardRef} a={a} b={b} colorA={COLOR_A} colorB={COLOR_B} lines={lines} watermark={!isPro} />
        </View>
        <HudButton label={sharing ? t.compare.preparing : t.compare.share} disabled={sharing} onPress={onShare} className="mt-3" />
      </HudCard>

        </>
      ) : (
        <HudCard title={t.compare.limitTitle} tone="amber">
          <HudText>{t.compare.limitText}</HudText>
          <HudButton label={t.compare.unlockMore} className="mt-3" onPress={() => setPaywall(true)} />
        </HudCard>
      )}

      <PaywallModal
        visible={paywall}
        onClose={() => setPaywall(false)}
        reason={t.compare.paywallReason}
        reward={{ label: t.compare.rewardLabel, onEarned: rewardCompares }}
      />

      <AircraftPicker
        visible={picking !== null}
        title={picking === 'a' ? t.compare.selectA : t.compare.selectB}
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
  t,
  onPress,
}: {
  side: string;
  color: string;
  aircraft: Aircraft;
  t: Strings;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.compare.slotLabel(side, aircraft.name)}
      onPress={onPress}
      className="flex-1 border bg-hud-panel p-3 active:bg-hud-panelAlt"
      style={{ borderColor: color }}>
      <Text className="font-mono text-[10px] uppercase tracking-widest" style={{ color }}>
        {t.compare.slotChange(side)}
      </Text>
      <Text numberOfLines={2} className="mt-1 font-mono text-sm text-hud-text">
        {aircraft.name}
      </Text>
      <Text numberOfLines={1} className="mt-0.5 text-[11px] text-hud-muted">
        {t.category[aircraft.category]}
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

function verdictLines(a: Aircraft, b: Aircraft, d: DuelResult, units: UnitSystem, t: Strings): string[] {
  const km = (v: number) => formatDistance(Math.round(v), units);
  const name = (s: 'a' | 'b') => (s === 'a' ? a.name : b.name);
  const out: string[] = [];

  if (d.firstLook === 'none') out.push(t.compare.lookNone);
  else if (d.firstLook === 'tie') out.push(t.compare.lookTie);
  else {
    const margin = Math.abs(d.a.detectsAtKm - d.b.detectsAtKm);
    out.push(t.compare.lookWinner(name(d.firstLook), km(margin)));
  }

  if (d.firstShot === 'none') out.push(t.compare.shotNone);
  else if (d.firstShot === 'tie') out.push(t.compare.shotTie);
  else {
    const s = d[d.firstShot];
    out.push(t.compare.shotWinner(name(d.firstShot), s.missile?.name ?? t.compare.missile, km(s.firstShotKm)));
  }
  return out;
}
