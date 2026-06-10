/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0f1923', 800: '#162130', 700: '#1c2d40' },
        gold: { DEFAULT: '#c9a84c', light: '#e0c068', dark: '#a07830' },
      },
      fontFamily: {
        arabic: ['Cairo', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
