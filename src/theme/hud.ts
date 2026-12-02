import { DarkTheme, type Theme } from 'expo-router';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { hud } = require('./palette') as { hud: Record<HudColor, string> };

export type HudColor =
  | 'bg'
  | 'panel'
  | 'panelAlt'
  | 'border'
  | 'grid'
  | 'primary'
  | 'primaryDim'
  | 'text'
  | 'muted'
  | 'amber'
  | 'red'
  | 'cyan';

export const HUD = hud;

export const hudNavigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: HUD.primary,
    background: HUD.bg,
    card: HUD.panel,
    text: HUD.text,
    border: HUD.border,
    notification: HUD.amber,
  },
};
