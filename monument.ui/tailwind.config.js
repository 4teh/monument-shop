/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: { dark: '#86671F', DEFAULT: '#B08A3C', light: '#C29A4B', bright: '#D4AF37', pale: '#F3D182' },
        ink: { DEFAULT: '#111418', soft: '#171C22', line: '#2A323D' },
        ivory: '#F2F0EA',
        mist: '#A8B0B8',
        paper: '#FDFDFB',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
