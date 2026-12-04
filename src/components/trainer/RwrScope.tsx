import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

import type { EmitterRole } from '@/data/schema';
import { useT } from '@/i18n';
import { HUD } from '@/theme/hud';

/** Ring by threat role: tracking radars plot closer to the centre (more lethal). */
const RING: Record<EmitterRole, number> = { sam_track: 0.35, aaa: 0.45, sam_search: 0.7, airborne: 0.8 };

/** Simplified radar-warning scope with one contact. Training symbology only. */
export function RwrScope({
  code,
  role,
  bearingDeg,
  size = 240,
}: {
  code: string;
  role: EmitterRole;
  bearingDeg: number;
  size?: number;
}) {
  const t = useT();
  const c = size / 2;
  const r = c - 8;
  const a = ((bearingDeg - 90) * Math.PI) / 180;
  const x = c + Math.cos(a) * r * RING[role];
  const y = c + Math.sin(a) * r * RING[role];
  const color = role === 'airborne' ? HUD.amber : HUD.red;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} accessibilityLabel={t.trainer.scopeLabel(code)}>
      <Circle cx={c} cy={c} r={r} fill={HUD.panel} stroke={HUD.border} strokeWidth={2} />
      {[0.33, 0.66].map((k) => (
        <Circle key={k} cx={c} cy={c} r={r * k} fill="none" stroke={HUD.grid} strokeDasharray="3,4" />
      ))}
      <Line x1={c - r} y1={c} x2={c + r} y2={c} stroke={HUD.grid} />
      <Line x1={c} y1={c - r} x2={c} y2={c + r} stroke={HUD.grid} />
      {/* own aircraft */}
      <Path d={`M ${c} ${c - 8} L ${c + 6} ${c + 6} L ${c} ${c + 3} L ${c - 6} ${c + 6} Z`} fill={HUD.primary} />
      <G>
        {/* airborne emitters get a "hat" above the symbol */}
        {role === 'airborne' && (
          <Path d={`M ${x - 14} ${y - 10} L ${x} ${y - 18} L ${x + 14} ${y - 10}`} stroke={color} strokeWidth={2} fill="none" />
        )}
        {role === 'sam_track' && <Circle cx={x} cy={y - 4} r={16} stroke={color} strokeWidth={2} fill="none" />}
        <SvgText x={x} y={y + 1} fill={color} fontSize={14} fontFamily="SpaceMono" fontWeight="bold" textAnchor="middle">
          {code}
        </SvgText>
      </G>
    </Svg>
  );
}
