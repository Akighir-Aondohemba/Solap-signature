/** @type {import('tailwindcss').Config} */
// Brand palette from the Solap Group logo: black, orange (#F85200) and green (#005200).
// Token names are kept from the first theme: `ink` = black scale, `gold` = brand orange, `leaf` = brand green.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#111111', 900: '#050505', 800: '#1A1A1A', 700: '#262626', 600: '#3A3A3A' },
        gold: { DEFAULT: '#F85200', light: '#FF8A4C', dark: '#C24000' },
        leaf: { DEFAULT: '#005200', light: '#1E8C1E', dark: '#003A00' },
        cream: { DEFAULT: '#F7F7F3', dark: '#EAEAE2' },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(17,17,17,.06), 0 8px 24px rgba(17,17,17,.08)',
      },
      maxWidth: { site: '1240px' },
    },
  },
  plugins: [],
};
