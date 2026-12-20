/** @type {import('tailwindcss').Config} */
// Brand palette from the Solap Signature logo, balanced ~60% black/white, ~30% green, ~10% orange.
//   ink    = forest green-black scale (base): reads as black, tinted toward the logo green
//   gold   = brand GREEN for links, labels, badges, highlights (token name kept from the first theme)
//            DEFAULT/light are bright greens for dark backgrounds; dark is the logo green for light backgrounds
//   leaf   = logo green (#005200)
//   accent = brand ORANGE (#F85200), reserved for main action buttons (.btn-gold / .btn-accent)
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0E1A14', 900: '#07110C', 800: '#15241C', 700: '#1E3127', 600: '#2D4337' },
        gold: { DEFAULT: '#5DBB63', light: '#8ED492', dark: '#005200' },
        accent: { DEFAULT: '#F85200', light: '#FF7A33', dark: '#C24000' },
        leaf: { DEFAULT: '#005200', light: '#1E8C1E', dark: '#003A00' },
        cream: { DEFAULT: '#F7F7F3', dark: '#EAEAE2' },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,26,20,.06), 0 8px 24px rgba(14,26,20,.08)',
      },
      maxWidth: { site: '1240px' },
    },
  },
  plugins: [],
};
