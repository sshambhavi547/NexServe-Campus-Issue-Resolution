/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0B1220',
          900: '#101A33',
          800: '#182544',
          700: '#233257',
          600: '#334372',
        },
        surface: {
          DEFAULT: '#FBFAF7',
          muted: '#F1EFE9',
          card: '#FFFFFF',
        },
        signal: {
          950: '#2E2009',
          50: '#FEF6E7',
          200: '#F8D89B',
          400: '#F2A93B',
          600: '#D68A16',
        },
        resolve: {
          950: '#07211A',
          50: '#E9F7F1',
          200: '#A7DFC9',
          400: '#1F9D7C',
          600: '#137A5F',
        },
        breach: {
          950: '#2E120A',
          50: '#FDEEEA',
          200: '#F3C9BA',
          400: '#D9532C',
          600: '#B33D1C',
        },
        slate: {
          50: '#F6F6F4',
          100: '#EBEAE6',
          200: '#D9D7D0',
          400: '#8B8A82',
          600: '#5B5A54',
          800: '#33322D',
        },
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        lg: '12px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 26, 51, 0.06), 0 1px 0 rgba(16, 26, 51, 0.04)',
      },
    },
  },
  plugins: [],
};