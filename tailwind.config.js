/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      colors: {
        primary: 'hsl(var(--color-primary) / <alpha-value>)',
        onPrimary: 'hsl(var(--color-onPrimary) / <alpha-value>)',
        primaryContainer: 'hsl(var(--color-primaryContainer) / <alpha-value>)',
        onPrimaryContainer: 'hsl(var(--color-onPrimaryContainer) / <alpha-value>)',
        
        secondary: 'hsl(var(--color-secondary) / <alpha-value>)',
        onSecondary: 'hsl(var(--color-onSecondary) / <alpha-value>)',
        secondaryContainer: 'hsl(var(--color-secondaryContainer) / <alpha-value>)',
        onSecondaryContainer: 'hsl(var(--color-onSecondaryContainer) / <alpha-value>)',

        tertiary: 'hsl(var(--color-tertiary) / <alpha-value>)',
        onTertiary: 'hsl(var(--color-onTertiary) / <alpha-value>)',
        tertiaryContainer: 'hsl(var(--color-tertiaryContainer) / <alpha-value>)',
        onTertiaryContainer: 'hsl(var(--color-onTertiaryContainer) / <alpha-value>)',
        
        error: 'hsl(var(--color-error) / <alpha-value>)',
        onError: 'hsl(var(--color-onError) / <alpha-value>)',
        errorContainer: 'hsl(var(--color-errorContainer) / <alpha-value>)',
        onErrorContainer: 'hsl(var(--color-onErrorContainer) / <alpha-value>)',

        background: 'hsl(var(--color-background) / <alpha-value>)',
        onBackground: 'hsl(var(--color-onBackground) / <alpha-value>)',
        
        surface: 'hsl(var(--color-surface) / <alpha-value>)',
        onSurface: 'hsl(var(--color-onSurface) / <alpha-value>)',
        
        surfaceVariant: 'hsl(var(--color-surfaceVariant) / <alpha-value>)',
        onSurfaceVariant: 'hsl(var(--color-onSurfaceVariant) / <alpha-value>)',

        outline: 'hsl(var(--color-outline) / <alpha-value>)',
        outlineVariant: 'hsl(var(--color-outlineVariant) / <alpha-value>)',

        // Додаткові кольори поверхні
        surfaceDim: 'hsl(var(--color-surfaceDim) / <alpha-value>)',
        surfaceBright: 'hsl(var(--color-surfaceBright) / <alpha-value>)',
        surfaceContainerLowest: 'hsl(var(--color-surfaceContainerLowest) / <alpha-value>)',
        surfaceContainerLow: 'hsl(var(--color-surfaceContainerLow) / <alpha-value>)',
        surfaceContainer: 'hsl(var(--color-surfaceContainer) / <alpha-value>)',
        surfaceContainerHigh: 'hsl(var(--color-surfaceContainerHigh) / <alpha-value>)',
        surfaceContainerHighest: 'hsl(var(--color-surfaceContainerHighest) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Inter"', 'sans-serif'],
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'scale-in': { from: { transform: 'scale(0.95)', opacity: '0' }, to: { transform: 'scale(1)', opacity: '1' } },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out forwards',
        'scale-in': 'scale-in 0.2s ease-out forwards',
      },
    },
  },
  plugins: [],
};
