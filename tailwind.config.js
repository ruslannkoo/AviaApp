/** @type {import('tailwindcss').Config} */
const { hud } = require('./src/theme/palette');

module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  // The app is dark-only and sets its color scheme explicitly, which NativeWind
  // only allows in 'class' mode (the default 'media' mode throws on web).
  darkMode: 'class',
  theme: {
    extend: {
      colors: { hud },
      fontFamily: {
        mono: ['SpaceMono'],
      },
    },
  },
  plugins: [],
};
