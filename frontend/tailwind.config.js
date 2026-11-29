/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Literary color palette
        ivory: {
          50: '#FDFBF7',
          100: '#FAF7F2',
          200: '#F4ECE1',
          300: '#E8DCC9',
          400: '#D5C3A7',
          500: '#BC9D75',
        },
        ink: {
          50: '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          300: '#9FB3C8',
          700: '#243B53',
          800: '#152438',
          900: '#0B132B',
          950: '#070C1B',
        },
        burgundy: {
          50: '#FDF2F4',
          100: '#FCE7EB',
          200: '#F8D0D8',
          500: '#C53030',
          700: '#8A1826',
          800: '#6E131E',
          900: '#520E16',
        },
        copper: {
          50: '#FDF7F4',
          100: '#F7E7DE',
          300: '#E5AB8B',
          500: '#C87D55',
          600: '#B8683D',
          700: '#9C5029',
          800: '#7F3D1C',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
