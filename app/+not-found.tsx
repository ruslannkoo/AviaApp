import { Link, Stack } from 'expo-router';

import { HudCard, HudScreen, HudText } from '@/components/ui';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'NO TRACK' }} />
      <HudScreen>
        <HudCard title="Lost contact" tone="red">
          <HudText>This screen does not exist.</HudText>
          <Link href="/" className="mt-3 font-mono text-sm uppercase text-hud-primary">
            Return to catalog
          </Link>
        </HudCard>
      </HudScreen>
    </>
  );
}
