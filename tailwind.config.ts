import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cinema: {
          black: '#070709',
          charcoal: '#101014',
          surface: '#17171d',
          elevated: '#1f1f27',
          border: 'rgba(255, 255, 255, 0.09)',
          ivory: '#f4f0e8',
          muted: '#9b968c',
          gold: '#d4b475',
          cobalt: '#295bff',
          crimson: '#d94848',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        editorial: '0.18em',
        widePlus: '0.24em',
      },
      boxShadow: {
        poster: '0 24px 60px -15px rgba(0, 0, 0, 0.85)',
        glow: '0 0 40px -10px rgba(212, 180, 117, 0.25)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
      },
    },
  },
  plugins: [],
};

export default config;
