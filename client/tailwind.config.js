/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Fredoka for Latin; Noto fallbacks cover Telugu / Hindi / Kannada.
        play: ['Fredoka', '"Noto Sans Telugu"', '"Noto Sans Devanagari"', '"Noto Sans Kannada"', 'system-ui', 'sans-serif'],
      },
      colors: {
        sun: '#FFC83D',
        sky: '#7CC8F5',
        mint: '#8EDDB0',
        coral: '#FF7A6B',
        plum: '#3B2A5A',
        cloud: '#F4FBFF',
      },
      boxShadow: {
        pop: '0 6px 0 rgba(59,42,90,.18)',
        soft: '0 10px 30px rgba(59,42,90,.16)',
      },
    },
  },
  plugins: [],
};
