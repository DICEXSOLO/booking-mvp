/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#6366F1', dark: '#4F46E5' }
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0,0,0,0.15)'
      }
    }
  },
  plugins: []
};