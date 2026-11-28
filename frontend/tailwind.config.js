/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#244c37',
        leaf: '#527b4c',
        sage: '#e8eee1',
        cream: '#f8f8f2',
        ink: '#20291f',
        clay: '#c8764d',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 12px 35px rgba(37, 58, 38, 0.07)',
      },
    },
  },
  plugins: [],
};
