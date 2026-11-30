import { View } from 'react-native';

import { HudBadge, HudButton, HudCard, HudDivider, HudScreen, HudText } from '@/components/ui';
import { aircraft, airDefense, getAircraft, weapons } from '@/data';

// Stage 2 placeholder: proves the bundled dataset loads. The real catalog
// (search, filters, aircraft cards) arrives in stage 3.
export default function CatalogScreen() {
  const sample = getAircraft('f-16v');

  return (
    <HudScreen>
      <HudText variant="title">AeroForce DB</HudText>
      <HudText variant="caption">Military aviation reference · open-source data</HudText>

      {sample && (
        <HudCard title="Sample entry" meta={sample.originCountry.toUpperCase()}>
          <View className="flex-row items-center justify-between">
            <HudText variant="value">{sample.name}</HudText>
          </View>
          <View className="mt-1 flex-row gap-1">
            <HudBadge label={`Gen ${sample.generation}`} />
            <HudBadge label={sample.sensors.radarType} tone="cyan" />
          </View>
          <HudDivider />
          <View className="flex-row justify-between">
            <HudText variant="label">Max speed</HudText>
            <HudText variant="value">M {sample.specs.maxSpeedMach.toFixed(1)}</HudText>
          </View>
          <View className="flex-row justify-between">
            <HudText variant="label">Combat radius</HudText>
            <HudText variant="value">{sample.specs.combatRadiusKm} km</HudText>
          </View>
        </HudCard>
      )}

      <HudCard title="Database" tone="amber" meta="LOCAL">
        <HudText>
          {aircraft.length} aircraft & UAVs · {weapons.length} weapons · {airDefense.length} air
          defense systems
        </HudText>
      </HudCard>

      <View className="flex-row gap-2">
        <HudButton label="Open" className="flex-1" />
        <HudButton label="Compare" variant="ghost" className="flex-1" />
      </View>
    </HudScreen>
  );
}
