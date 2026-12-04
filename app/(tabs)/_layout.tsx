import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { useT } from '@/i18n';
import { HUD } from '@/theme/hud';

type IconName = SymbolViewProps['name'];

function TabIcon({ name, color }: { name: IconName; color: SymbolViewProps['tintColor'] }) {
  return <SymbolView name={name} tintColor={color} size={22} />;
}

export default function TabLayout() {
  const t = useT();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: HUD.primary,
        tabBarInactiveTintColor: HUD.muted,
        tabBarStyle: { backgroundColor: HUD.panel, borderTopColor: HUD.border },
        tabBarLabelStyle: { fontFamily: 'SpaceMono', fontSize: 10 },
        headerStyle: { backgroundColor: HUD.panel },
        headerTintColor: HUD.primary,
        headerTitleStyle: { fontFamily: 'SpaceMono', letterSpacing: 2 },
        sceneStyle: { backgroundColor: HUD.bg },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.catalog,
          tabBarIcon: ({ color }) => (
            <TabIcon name={{ ios: 'airplane', android: 'flight', web: 'flight' }} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="compare"
        options={{
          title: t.tabs.compare,
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'arrow.left.arrow.right', android: 'compare_arrows', web: 'compare_arrows' }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="trainer"
        options={{
          title: t.tabs.trainer,
          tabBarIcon: ({ color }) => (
            <TabIcon name={{ ios: 'scope', android: 'gps_fixed', web: 'gps_fixed' }} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t.tabs.settings,
          tabBarIcon: ({ color }) => (
            <TabIcon name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
