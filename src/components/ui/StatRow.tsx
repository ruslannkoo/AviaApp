import { View } from 'react-native';

import { HudText } from './HudText';

/** Label / value row used in spec tables. */
export function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-baseline justify-between gap-3 border-b border-hud-grid py-1.5">
      <HudText variant="label" className="shrink">
        {label}
      </HudText>
      <HudText variant="value" className="shrink text-right text-sm">
        {value}
      </HudText>
    </View>
  );
}
