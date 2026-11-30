// Single source of truth for HUD colors: used by tailwind.config.js and by
// TypeScript code (via src/theme/hud.ts) for places classNames can't reach
// (navigation theme, SVG strokes, tab bar).
const hud = {
  bg: '#05090A', // display glass, near-black with a green cast
  panel: '#0B1412', // MFD panel fill
  panelAlt: '#101D1A',
  border: '#1E3A32',
  grid: '#14261F',
  primary: '#39FF88', // phosphor green: main symbology
  primaryDim: '#1F8F4F',
  text: '#C8F5D8',
  muted: '#6B8F7C',
  amber: '#FFB000', // caution
  red: '#FF3B3B', // warning / threat
  cyan: '#3FD0FF', // friendly / info
};

module.exports = { hud };
