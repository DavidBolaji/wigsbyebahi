import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['var(--font-heading)', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', '"DM Sans"', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        brand: {
          50:  '#fdf2f4',
          100: '#fce8ec',
          200: '#f9d4db',
          300: '#f5b3bf',
          400: '#ee8799',
          500: '#e05575',
          600: '#cc3860',
          700: '#ab2750',
          800: '#8d2044',
          900: '#77213c',
        },
      },
      boxShadow: {
        soft: '0 18px 50px rgba(132, 136, 150, 0.14)',
        card: '0 4px 24px rgba(0,0,0,0.06)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};

export default config;
