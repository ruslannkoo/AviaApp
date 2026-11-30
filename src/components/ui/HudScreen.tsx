import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

/** Standard scrollable screen body on the HUD background. */
export function HudScreen({ children }: { children: ReactNode }) {
  return (
    <ScrollView className="flex-1 bg-hud-bg" contentContainerClassName="gap-3 p-4">
      {children}
    </ScrollView>
  );
}

/** Thin horizontal reticle line used to separate HUD sections. */
export function HudDivider() {
  return <View className="my-1 h-px bg-hud-grid" />;
}
