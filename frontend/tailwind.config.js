const token = name => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // Light and dark values are in src/index.css
      colors: {
        paper: token('paper'),
        surface: token('surface'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        brand: { DEFAULT: token('brand'), soft: token('brand-soft'), solid: '#2563eb' },
        danger: token('danger'),
        good: token('good')
      },
      fontFamily: {
        sans: ['Archivo', 'Archivo Fallback', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
};
