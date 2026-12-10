/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mesh: {
          bg: '#070b14',
          panel: '#0e1525',
          card: '#131d33',
          border: '#253552',
          text: '#f1f5f9',
          muted: '#94a3b8',
          accent: '#38bdf8',
          safe: '#22c55e',
          warn: '#f59e0b',
          danger: '#ef4444',
        },
      },
    },
  },
  plugins: [],
};
