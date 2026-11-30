import { HudCard, HudScreen, HudText } from '@/components/ui';

export default function SettingsScreen() {
  return (
    <HudScreen>
      <HudCard title="Settings" meta="STBY">
        <HudText>Language, units (metric / imperial) and Pro status.</HudText>
      </HudCard>
    </HudScreen>
  );
}
