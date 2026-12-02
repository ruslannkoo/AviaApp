import { Pressable, ScrollView, Text } from 'react-native';

import type { SegmentedOption } from './Segmented';

/** Horizontally scrolling filter chips; one active at a time. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            className={`min-h-9 justify-center border px-3 ${active ? 'border-hud-primary bg-hud-primary/10' : 'border-hud-border'}`}>
            <Text className={`font-mono text-xs uppercase ${active ? 'text-hud-primary' : 'text-hud-muted'}`}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
