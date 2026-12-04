import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HudButton, HudText, SearchField } from '@/components/ui';
import { aircraft } from '@/data';
import { useT } from '@/i18n';
import { filterAircraft } from '@/utils/search';

/** Full-screen searchable aircraft list. */
export function AircraftPicker({
  visible,
  title,
  selectedId,
  onPick,
  onClose,
}: {
  visible: boolean;
  title: string;
  selectedId?: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [query, setQuery] = useState('');
  const items = useMemo(() => filterAircraft(aircraft, query, 'all'), [query]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <SafeAreaView className="flex-1 bg-hud-bg">
        <View className="gap-3 p-4">
          <View className="flex-row items-center justify-between">
            <HudText variant="title" className="text-base">
              {title}
            </HudText>
            <HudButton label={t.common.close} variant="ghost" onPress={onClose} />
          </View>
          <SearchField value={query} onChangeText={setQuery} placeholder={t.compare.pickerSearch} />
        </View>
        <FlatList
          data={items}
          keyExtractor={(a) => a.id}
          contentContainerClassName="gap-2 px-4 pb-8"
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const active = item.id === selectedId;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  onPick(item.id);
                  setQuery('');
                }}
                className={`border px-3 py-2.5 ${active ? 'border-hud-primary bg-hud-primary/10' : 'border-hud-border bg-hud-panel'}`}>
                <Text className="font-mono text-base text-hud-primary">{item.name}</Text>
                <Text className="text-xs text-hud-muted">
                  {t.category[item.category]} · {item.originCountry}
                </Text>
              </Pressable>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}
