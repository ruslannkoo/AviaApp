import { Link, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { HudBadge } from '@/components/ui';

export interface EntryRowProps {
  href: Href;
  title: string;
  subtitle: string;
  badges?: { label: string; tone?: 'primary' | 'amber' | 'red' | 'cyan' | 'muted' }[];
  /** Right-aligned key figure (e.g. max speed, range). */
  metric?: string;
  metricLabel?: string;
}

export function EntryRow({ href, title, subtitle, badges = [], metric, metricLabel }: EntryRowProps) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        className="flex-row items-center gap-3 border border-hud-border bg-hud-panel px-3 py-2.5 active:bg-hud-panelAlt">
        <View className="flex-1 gap-1">
          <Text numberOfLines={1} className="font-mono text-base text-hud-primary">
            {title}
          </Text>
          <Text numberOfLines={1} className="text-xs text-hud-muted">
            {subtitle}
          </Text>
          {badges.length ? (
            <View className="flex-row flex-wrap gap-1">
              {badges.map((b) => (
                <HudBadge key={b.label} label={b.label} tone={b.tone} />
              ))}
            </View>
          ) : null}
        </View>
        {metric ? (
          <View className="items-end">
            <Text className="font-mono text-sm text-hud-text">{metric}</Text>
            {metricLabel ? <Text className="font-mono text-[10px] uppercase text-hud-muted">{metricLabel}</Text> : null}
          </View>
        ) : null}
        <Text className="font-mono text-hud-muted">›</Text>
      </Pressable>
    </Link>
  );
}
