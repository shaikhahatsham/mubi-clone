import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cinema: {
          black: '#050506',
          charcoal: '#0b0b0e',
          surface: '#111115',
          elevated: '#18181d',
          border: 'rgba(255, 255, 255, 0.08)',
          ivory: '#f5f2eb',
          muted: '#8a867e',
          gold: '#c9a96e',
          cobalt: '#7c93b8',
          crimson: '#b85454',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        editorial: '0.22em',
        widePlus: '0.28em',
      },
      boxShadow: {
        poster: '0 28px 65px -20px rgba(0, 0, 0, 0.92)',
        glow: '0 0 0 1px rgba(201, 169, 110, 0.25)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.35s ease-out forwards',
      },
    },
  },
  plugins: [],
};

export default config;
