import { Pressable, Text, View } from 'react-native';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

/** Equal-width segmented switch (MFD page selector). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View className="flex-row border border-hud-border">
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            className={`min-h-10 flex-1 items-center justify-center px-2 ${active ? 'bg-hud-primary/15' : ''} ${i > 0 ? 'border-l border-hud-border' : ''}`}>
            <Text
              numberOfLines={1}
              className={`font-mono text-xs uppercase tracking-wider ${active ? 'text-hud-primary' : 'text-hud-muted'}`}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
