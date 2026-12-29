/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        md: {
          surface: '#FFFBFE',
          onSurface: '#1C1B1F',
          primary: '#6750A4',
          onPrimary: '#FFFFFF',
          secondaryContainer: '#E8DEF8',
          onSecondaryContainer: '#1D192B',
          tertiary: '#7D5260',
          tertiaryContainer: '#FFD8E4',
          onTertiaryContainer: '#31111D',
          surfaceContainer: '#F3EDF7',
          surfaceContainerLow: '#E7E0EC',
          outline: '#79747E',
          outlineVariant: '#CAC4D0',
          onSurfaceVariant: '#49454F',
        },
      },
      fontFamily: {
        sans: ['Roboto', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Roboto', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Roboto Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      transitionTimingFunction: {
        'md3': 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
};
