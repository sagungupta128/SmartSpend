/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        plumGlass: {
          bg: '#F2EFF4',
          card: '#FFFFFF',
          primary: '#76647F',
          secondary: '#B3A3BC',
          accent: '#E2D9E8',
          text: '#332B39',
          muted: '#766E79',
          border: '#E3DDE7',
          hover: '#604D6A',
        },
        mineralGlass: {
          bg: '#101B20',
          card: '#1C2B30',
          primary: '#397C78',
          secondary: '#78AFA3',
          accent: '#C5A477',
          text: '#F2EDE4',
          muted: '#A9B8B6',
          border: '#304248',
          hover: '#4B938A',
        },
      },
      boxShadow: {
        glass: '0 8px 30px rgba(51, 43, 57, 0.05)',
        glassDark: '0 10px 34px rgba(0, 0, 0, 0.28)',
      },
    },
  },
  plugins: [],
};
