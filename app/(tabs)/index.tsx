import { View } from 'react-native';

import { HudBadge, HudButton, HudCard, HudDivider, HudScreen, HudText } from '@/components/ui';

// Stage 1 placeholder: shows the HUD component kit. The real catalog
// (search, filters, aircraft cards) arrives in stage 3.
export default function CatalogScreen() {
  return (
    <HudScreen>
      <HudText variant="title">AeroForce DB</HudText>
      <HudText variant="caption">Military aviation reference · open-source data</HudText>

      <HudCard title="Sample entry" meta="PG 1/1">
        <View className="flex-row items-center justify-between">
          <HudText variant="value">F-16V</HudText>
          <View className="flex-row gap-1">
            <HudBadge label="Gen 4+" />
            <HudBadge label="AESA" tone="cyan" />
          </View>
        </View>
        <HudDivider />
        <View className="flex-row justify-between">
          <HudText variant="label">Max speed</HudText>
          <HudText variant="value">M 2.0</HudText>
        </View>
        <View className="flex-row justify-between">
          <HudText variant="label">Combat radius</HudText>
          <HudText variant="value">550 km</HudText>
        </View>
      </HudCard>

      <HudCard title="Status" tone="amber">
        <HudText>Catalog data loads in stage 2.</HudText>
      </HudCard>

      <View className="flex-row gap-2">
        <HudButton label="Open" className="flex-1" />
        <HudButton label="Compare" variant="ghost" className="flex-1" />
      </View>
    </HudScreen>
  );
}
