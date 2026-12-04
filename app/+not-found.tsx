import { Link, Stack } from 'expo-router';

import { HudCard, HudScreen, HudText } from '@/components/ui';
import { useT } from '@/i18n';

export default function NotFoundScreen() {
  const t = useT();
  return (
    <>
      <Stack.Screen options={{ title: t.common.noTrack }} />
      <HudScreen>
        <HudCard title={t.notFound.title} tone="red">
          <HudText>{t.notFound.text}</HudText>
          <Link href="/" className="mt-3 font-mono text-sm uppercase text-hud-primary">
            {t.notFound.home}
          </Link>
        </HudCard>
      </HudScreen>
    </>
  );
}
