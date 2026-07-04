/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // PorciControl 360 professional porcine palette (greens, dark slates, rich alerts)
        primary: {
          50: '#f2faf5',
          100: '#e2f5eb',
          200: '#c5ebd7',
          300: '#97d9b7',
          400: '#62bf90',
          500: '#3da374',
          600: '#2d845b',
          700: '#25694a',
          800: '#1f533c',
          900: '#1a4533',
          950: '#0e271d',
        },
        slate: {
          850: '#141d2e',
          900: '#0f172a',
          950: '#020617',
        }
      }
    },
  },
  plugins: [],
}
