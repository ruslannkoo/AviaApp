import { Pressable, Text, type PressableProps } from 'react-native';

type Variant = 'primary' | 'ghost' | 'danger';

const containers: Record<Variant, string> = {
  primary: 'border-hud-primary bg-hud-primary/10',
  ghost: 'border-hud-border bg-transparent',
  danger: 'border-hud-red bg-hud-red/10',
};

const labels: Record<Variant, string> = {
  primary: 'text-hud-primary',
  ghost: 'text-hud-text',
  danger: 'text-hud-red',
};

export interface HudButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: Variant;
  className?: string;
}

export function HudButton({
  label,
  variant = 'primary',
  disabled,
  className = '',
  ...rest
}: HudButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      className={`min-h-11 items-center justify-center border px-4 py-2 active:opacity-60 ${containers[variant]} ${disabled ? 'opacity-40' : ''} ${className}`}
      {...rest}>
      <Text className={`font-mono text-sm uppercase tracking-widest ${labels[variant]}`}>
        {label}
      </Text>
    </Pressable>
  );
}
