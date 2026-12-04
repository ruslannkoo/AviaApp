import { Text, View } from 'react-native';

import { HudText } from '@/components/ui';
import { useT } from '@/i18n';

export interface DetectionLane {
  label: string;
  color: string;
  /** Radar detection range against the opponent (km). */
  detectKm: number;
  /** Longest air-to-air missile range (km), if any. */
  missileKm?: number;
  format: (km: number) => string;
}

/**
 * Horizontal range scale: a solid bar for radar detection range and a
 * tick for missile range, per side, on a shared axis.
 */
export function DetectionBar({ lanes }: { lanes: DetectionLane[] }) {
  const t = useT();
  const max = Math.max(1, ...lanes.flatMap((l) => [l.detectKm, l.missileKm ?? 0])) * 1.08;
  const pct = (km: number) => `${(km / max) * 100}%` as const;

  return (
    <View className="gap-3">
      {lanes.map((l) => (
        <View key={l.label} className="gap-1">
          <View className="flex-row justify-between">
            <Text numberOfLines={1} className="shrink font-mono text-xs uppercase" style={{ color: l.color }}>
              {l.label}
            </Text>
            <HudText variant="value" className="text-xs">
              {l.detectKm > 0 ? t.compare.sees(l.format(l.detectKm)) : t.compare.noRadar}
            </HudText>
          </View>
          <View className="h-4 justify-center border border-hud-border">
            {l.detectKm > 0 && (
              <View className="h-full" style={{ width: pct(l.detectKm), backgroundColor: l.color, opacity: 0.45 }} />
            )}
            {l.missileKm ? (
              <View
                className="absolute -bottom-1 -top-1 w-0.5 bg-hud-text"
                style={{ left: pct(l.missileKm) }}
                accessibilityLabel={t.compare.missileRange(l.format(l.missileKm))}
              />
            ) : null}
          </View>
        </View>
      ))}
      <View className="flex-row items-center gap-3">
        <View className="flex-row items-center gap-1">
          <View className="h-2 w-4 bg-hud-muted" />
          <HudText variant="caption">{t.compare.legendRadar}</HudText>
        </View>
        <View className="flex-row items-center gap-1">
          <View className="h-3 w-0.5 bg-hud-text" />
          <HudText variant="caption">{t.compare.legendMissile}</HudText>
        </View>
      </View>
    </View>
  );
}
