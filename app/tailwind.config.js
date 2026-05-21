/** @type {import('tailwindcss').Config} */
module.exports = {
  mode: "jit",
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cream: '#FAF7F2',
        ink: '#1C1917',
        accent: '#D4431A',
        'accent-light': '#FFF0EC',
        'accent-dark': '#A83414',
        muted: '#78716C',
        sand: '#E7E0D8',
        'sand-dark': '#D6CEC4',
      }
    }
  },
  darkMode: "class",
  content: ["./src/**/*.{tsx,ts,js}", "./.plasmo/**/*.tsx", "./src/**/*.tsx"],
  plugins: []
}
