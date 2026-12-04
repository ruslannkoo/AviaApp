import type { ComponentRef, Ref } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';

import { RadarChart } from '@/components/tactical/RadarChart';
import type { Aircraft } from '@/data/schema';
import { useT } from '@/i18n';
import { HUD } from '@/theme/hud';

export interface ShareCardProps {
  a: Aircraft;
  b: Aircraft;
  colorA: string;
  colorB: string;
  lines: string[];
  watermark: boolean;
  ref?: Ref<ComponentRef<typeof View>>;
}

/**
 * Self-contained, fixed-size card captured as an image for sharing.
 * Uses inline styles only for colours so the snapshot matches on every platform.
 */
export function ShareCard({ a, b, colorA, colorB, lines, watermark, ref }: ShareCardProps) {
  // Fit inside a padded HudCard on narrow phones; cap at 360 for a crisp share image.
  const t = useT();
  const { width: screenW } = useWindowDimensions();
  const width = Math.min(360, screenW - 60);
  return (
    <View
      ref={ref}
      collapsable={false}
      style={{ width, backgroundColor: HUD.bg, borderColor: HUD.border, borderWidth: 1, padding: 16 }}>
      <Text style={{ color: HUD.muted, fontFamily: 'SpaceMono', fontSize: 10, letterSpacing: 2 }}>
        {t.compare.shareHeader}
      </Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={{ color: colorA, fontFamily: 'SpaceMono', fontSize: 15, flex: 1 }} numberOfLines={3}>
          {a.name}
        </Text>
        <Text style={{ color: HUD.muted, fontFamily: 'SpaceMono', fontSize: 13, marginHorizontal: 8 }}>{t.compare.vs}</Text>
        <Text
          style={{ color: colorB, fontFamily: 'SpaceMono', fontSize: 15, flex: 1, textAlign: 'right' }}
          numberOfLines={3}>
          {b.name}
        </Text>
      </View>
      <View style={{ alignItems: 'center', marginVertical: 4 }}>
        <RadarChart
          size={Math.min(240, width - 32)}
          series={[
            { ratings: a.ratings, color: colorA, label: a.name },
            { ratings: b.ratings, color: colorB, label: b.name },
          ]}
        />
      </View>
      {lines.map((l) => (
        <Text key={l} style={{ color: HUD.text, fontSize: 12, marginTop: 2 }}>
          {l}
        </Text>
      ))}
      {watermark && (
        <Text
          style={{ color: HUD.primaryDim, fontFamily: 'SpaceMono', fontSize: 10, marginTop: 10, textAlign: 'right' }}>
          {t.compare.watermark}
        </Text>
      )}
    </View>
  );
}
