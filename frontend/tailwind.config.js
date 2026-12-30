/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        editorial: ['"DM Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#EEF0FF',
          100: '#E0E4FF',
          200: '#C7CEFE',
          500: '#6359F0',
          600: '#5145E5',
          700: '#4338CA',
          900: '#27207A',
        },
        violet: {
          600: '#7C3AED',
        },
        canvas: '#F7F8FC',
        ink: '#111827',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(17, 24, 39, 0.04)',
        card: '0 1px 3px 0 rgba(17, 24, 39, 0.05), 0 1px 2px -1px rgba(17, 24, 39, 0.03)',
        'card-hover':
          '0 10px 25px -5px rgba(17, 24, 39, 0.06), 0 4px 10px -4px rgba(17, 24, 39, 0.04)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out both',
      },
    },
  },
  plugins: [],
};
