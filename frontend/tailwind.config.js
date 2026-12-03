/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#0B0D11',
        surface: '#12151B',
        elevated: '#181C24',
        border: '#222733',
        ink: '#EDF0F5',
        muted: '#8E96A4',
        subtle: '#5B6370',
        accent: '#10B981',
      },
    },
  },
  plugins: [],
};
