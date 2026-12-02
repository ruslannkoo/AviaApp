import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { RATING_KEYS, type Ratings } from '@/data/schema';
import { HUD } from '@/theme/hud';

export interface RadarSeries {
  ratings: Ratings;
  color: string;
  label: string;
}

export const RATING_AXIS_SHORT: Record<keyof Ratings, string> = {
  speed: 'SPD',
  agility: 'AGI',
  avionics: 'AVN',
  stealth: 'STL',
  payload: 'PLD',
  range: 'RNG',
};

/** 6-axis rating chart. Supports overlaying several series (duel compare). */
export function RadarChart({ series, size = 260 }: { series: RadarSeries[]; size?: number }) {
  const c = size / 2;
  const r = c - 30;
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / RATING_KEYS.length;
  const pt = (i: number, v: number) => {
    const a = angle(i);
    return [c + (r * v * Math.cos(a)) / 100, c + (r * v * Math.sin(a)) / 100] as const;
  };
  const poly = (v: (i: number) => number) => RATING_KEYS.map((_, i) => pt(i, v(i)).join(',')).join(' ');

  const description = series
    .map((s) => `${s.label}: ` + RATING_KEYS.map((k) => `${k} ${s.ratings[k]}`).join(', '))
    .join('; ');

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} accessibilityLabel={description}>
      {[20, 40, 60, 80, 100].map((ring) => (
        <Polygon
          key={ring}
          points={poly(() => ring)}
          fill="none"
          stroke={ring === 100 ? HUD.border : HUD.grid}
          strokeWidth={1}
        />
      ))}
      {RATING_KEYS.map((k, i) => {
        const [x, y] = pt(i, 100);
        const [lx, ly] = pt(i, 118);
        const anchor = Math.abs(lx - c) < 4 ? 'middle' : lx > c ? 'start' : 'end';
        return (
          <G key={k}>
            <Line x1={c} y1={c} x2={x} y2={y} stroke={HUD.grid} strokeWidth={1} />
            <SvgText
              x={lx}
              y={ly + 4}
              fill={HUD.muted}
              fontSize={10}
              fontFamily="SpaceMono"
              textAnchor={anchor}>
              {RATING_AXIS_SHORT[k]}
            </SvgText>
          </G>
        );
      })}
      {series.map((s) => (
        <G key={s.label}>
          <Polygon
            points={poly((i) => s.ratings[RATING_KEYS[i]])}
            fill={s.color}
            fillOpacity={0.15}
            stroke={s.color}
            strokeWidth={2}
          />
          {RATING_KEYS.map((k, i) => {
            const [x, y] = pt(i, s.ratings[k]);
            return <Circle key={k} cx={x} cy={y} r={3} fill={s.color} />;
          })}
        </G>
      ))}
    </Svg>
  );
}
