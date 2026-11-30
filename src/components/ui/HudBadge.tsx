import { Text, View } from 'react-native';

type Tone = 'primary' | 'amber' | 'red' | 'cyan' | 'muted';

const styles: Record<Tone, { box: string; text: string }> = {
  primary: { box: 'border-hud-primary', text: 'text-hud-primary' },
  amber: { box: 'border-hud-amber', text: 'text-hud-amber' },
  red: { box: 'border-hud-red', text: 'text-hud-red' },
  cyan: { box: 'border-hud-cyan', text: 'text-hud-cyan' },
  muted: { box: 'border-hud-border', text: 'text-hud-muted' },
};

export function HudBadge({ label, tone = 'primary' }: { label: string; tone?: Tone }) {
  const s = styles[tone];
  return (
    <View className={`self-start border px-1.5 py-0.5 ${s.box}`}>
      <Text className={`font-mono text-[10px] uppercase tracking-wider ${s.text}`}>{label}</Text>
    </View>
  );
}
