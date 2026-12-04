import { Pressable, Text, TextInput, View } from 'react-native';

import { useT } from '@/i18n';
import { HUD } from '@/theme/hud';

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}) {
  const t = useT();
  const label = placeholder ?? t.common.search;
  return (
    <View className="min-h-11 flex-row items-center border border-hud-border bg-hud-panel px-3">
      <Text className="mr-2 font-mono text-hud-primary">{'>'}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={label}
        placeholderTextColor={HUD.muted}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        accessibilityLabel={label}
        className="flex-1 py-2 font-mono text-sm text-hud-text"
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t.common.clearSearch} onPress={() => onChangeText('')} hitSlop={12}>
          <Text className="font-mono text-hud-muted">✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
