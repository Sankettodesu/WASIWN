/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // AnimeVerse Design System
        brand: {
          50:  '#fff1f1',
          100: '#ffe4e4',
          200: '#fecaca',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          900: '#7f1d1d',
        },
        surface: {
          950: '#0a0a0f',
          900: '#111118',
          800: '#1a1a24',
          700: '#22222e',
          600: '#2c2c3a',
          500: '#3a3a4a',
        },
        accent: {
          DEFAULT: '#e84040',
          hover:   '#ff5555',
          glow:    'rgba(232,64,64,0.25)',
        },
        text: {
          primary:   '#f0f0f5',
          secondary: '#9999aa',
          muted:     '#66667a',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        body:    ['"DM Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0a0a0f 0%, #1a0a0a 50%, #0a0a0f 100%)',
        'card-gradient': 'linear-gradient(180deg, transparent 40%, rgba(10,10,15,0.98) 100%)',
        'accent-gradient': 'linear-gradient(135deg, #e84040, #ff6b6b)',
      },
      boxShadow: {
        'accent': '0 0 20px rgba(232,64,64,0.3)',
        'card':   '0 4px 24px rgba(0,0,0,0.6)',
        'glow':   '0 0 40px rgba(232,64,64,0.15)',
      },
      animation: {
        'fade-in':    'fadeIn 0.4s ease-out',
        'slide-up':   'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}