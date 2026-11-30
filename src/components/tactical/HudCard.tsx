import type { ReactNode } from 'react';
import { Text, View, type ViewProps } from 'react-native';

type Tone = 'primary' | 'amber' | 'red' | 'cyan';

const toneBorder: Record<Tone, string> = {
  primary: 'border-hud-primary',
  amber: 'border-hud-amber',
  red: 'border-hud-red',
  cyan: 'border-hud-cyan',
};

const toneText: Record<Tone, string> = {
  primary: 'text-hud-primary',
  amber: 'text-hud-amber',
  red: 'text-hud-red',
  cyan: 'text-hud-cyan',
};

export interface HudCardProps extends ViewProps {
  /** Short uppercase label shown in the card's top bar, MFD-page style. */
  title?: string;
  /** Optional right-aligned label (e.g. status, page number). */
  meta?: string;
  tone?: Tone;
  children?: ReactNode;
}

/** Bracket-cornered MFD panel: the base container for all tactical UI. */
export function HudCard({
  title,
  meta,
  tone = 'primary',
  children,
  className = '',
  ...rest
}: HudCardProps) {
  const corner = `absolute h-3 w-3 ${toneBorder[tone]}`;

  return (
    <View className={`relative border border-hud-border bg-hud-panel p-3 ${className}`} {...rest}>
      <View pointerEvents="none" className={`${corner} -left-px -top-px border-l-2 border-t-2`} />
      <View pointerEvents="none" className={`${corner} -right-px -top-px border-r-2 border-t-2`} />
      <View pointerEvents="none" className={`${corner} -bottom-px -left-px border-b-2 border-l-2`} />
      <View pointerEvents="none" className={`${corner} -bottom-px -right-px border-b-2 border-r-2`} />

      {(title || meta) && (
        <View className="mb-2 flex-row items-center justify-between border-b border-hud-grid pb-1">
          <Text className={`font-mono text-xs uppercase tracking-widest ${toneText[tone]}`}>
            {title}
          </Text>
          {meta ? <Text className="font-mono text-xs text-hud-muted">{meta}</Text> : null}
        </View>
      )}
      {children}
    </View>
  );
}
