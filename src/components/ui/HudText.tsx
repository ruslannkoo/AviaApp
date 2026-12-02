import { Text, type TextProps } from 'react-native';

type Variant = 'title' | 'label' | 'body' | 'value' | 'caption';

const variants: Record<Variant, string> = {
  title: 'font-mono text-xl uppercase tracking-widest text-hud-primary',
  label: 'font-mono text-xs uppercase tracking-widest text-hud-muted',
  body: 'text-sm leading-5 text-hud-text',
  value: 'font-mono text-base text-hud-primary',
  caption: 'text-xs text-hud-muted',
};

export interface HudTextProps extends TextProps {
  variant?: Variant;
}

export function HudText({ variant = 'body', className = '', ...rest }: HudTextProps) {
  return <Text className={`${variants[variant]} ${className}`} {...rest} />;
}
