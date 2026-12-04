import { Pressable, View } from 'react-native';
import Svg, { G, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { weaponTypeShort } from '@/data/labels';
import { useT } from '@/i18n';
import type { Weapon, WeaponType } from '@/data/schema';
import { HUD } from '@/theme/hud';

const TYPE_COLOR: Record<WeaponType, string> = {
  aam: HUD.primary,
  arm: HUD.amber,
  cruise: HUD.red,
  agm: HUD.red,
  guided_bomb: HUD.cyan,
};

const W = 320;
const H = 150;

/**
 * Generic top-down planform with evenly spaced pylons (numbered left to
 * right, matching presetLoadouts). Type-specific blueprints come later.
 */
export function LoadoutMap({
  hardpoints,
  pylons,
  getWeapon,
  selected,
  onSelect,
}: {
  hardpoints: number;
  pylons: Record<number, string>;
  getWeapon: (id: string) => Weapon | undefined;
  selected?: number;
  onSelect?: (pylon: number) => void;
}) {
  const t = useT();
  const span = W - 40;
  const xOf = (n: number) => (hardpoints === 1 ? W / 2 : 20 + ((n - 1) * span) / (hardpoints - 1));
  const pitch = hardpoints > 1 ? span / (hardpoints - 1) : 24;
  const pw = Math.max(8, Math.min(14, pitch - 6));

  return (
    // Fixed aspect ratio keeps SVG coordinates and the touch overlay aligned.
    <View style={{ width: '100%', aspectRatio: W / H }}>
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
      {/* planform */}
      <Polygon
        points={`${W / 2},30 ${W - 10},78 ${W - 10},88 ${W / 2},74 10,88 10,78`}
        fill={HUD.panelAlt}
        stroke={HUD.border}
      />
      <Polygon
        points={`${W / 2 - 9},6 ${W / 2 + 9},6 ${W / 2 + 11},120 ${W / 2 - 11},120`}
        fill={HUD.panelAlt}
        stroke={HUD.border}
      />
      <Polygon
        points={`${W / 2},104 ${W / 2 + 40},124 ${W / 2 + 40},130 ${W / 2},122 ${W / 2 - 40},130 ${W / 2 - 40},124`}
        fill={HUD.panelAlt}
        stroke={HUD.border}
      />

      {Array.from({ length: hardpoints }, (_, i) => i + 1).map((n) => {
        const x = xOf(n);
        const weapon = pylons[n] ? getWeapon(pylons[n]) : undefined;
        const color = weapon ? TYPE_COLOR[weapon.type] : HUD.muted;
        const isSel = selected === n;
        return (
          <G key={n}>
            <Rect
              x={x - pw / 2}
              y={92}
              width={pw}
              height={24}
              fill={weapon ? color : 'none'}
              fillOpacity={weapon ? 0.35 : 0}
              stroke={isSel ? HUD.text : color}
              strokeWidth={isSel ? 2 : 1}
              strokeDasharray={weapon ? undefined : '2,2'}
            />
            {weapon && hardpoints <= 12 ? (
              <SvgText x={x} y={88} fill={color} fontSize={7} fontFamily="SpaceMono" textAnchor="middle">
                {weaponTypeShort[weapon.type]}
              </SvgText>
            ) : null}
            <SvgText
              x={x}
              y={132}
              fill={isSel ? HUD.text : HUD.muted}
              fontSize={9}
              fontFamily="SpaceMono"
              textAnchor="middle">
              {n}
            </SvgText>
          </G>
        );
      })}
    </Svg>
      {/* Native touch targets over each pylon (SVG press events are unreliable on web). */}
      {onSelect &&
        Array.from({ length: hardpoints }, (_, i) => i + 1).map((n) => {
          const weapon = pylons[n] ? getWeapon(pylons[n]) : undefined;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={t.loadoutMap.pylon(n, weapon?.name)}
              accessibilityState={{ selected: selected === n }}
              onPress={() => onSelect(n)}
              style={{
                position: 'absolute',
                left: `${((xOf(n) - pitch / 2) / W) * 100}%`,
                width: `${(pitch / W) * 100}%`,
                top: `${(80 / H) * 100}%`,
                height: `${(64 / H) * 100}%`,
              }}
            />
          );
        })}
    </View>
  );
}

export const loadoutTypeColor = TYPE_COLOR;
