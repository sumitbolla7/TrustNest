/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter Variable', 'system-ui', 'sans-serif'] },
      colors: { gold: '#D9B778', brand: { 50: '#F5F7FC', 100: '#E2E8F0', 200: '#D7E0FF', 400: '#6684EE', 450: '#3157D5', 500: '#3157D5', 600: '#2949B2', 700: '#203D9D', 800: '#101B35' } },
      gridTemplateColumns: {
        '70/30': '70% 28%',
      },
    },
  },
  plugins: [],
};
