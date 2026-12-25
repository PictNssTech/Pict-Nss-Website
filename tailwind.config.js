/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      // Custom colors for PICT NSS theme - NSS Official Colors
      colors: {
        primary: "#dde1f8",      // Light Blue (soft blue for backgrounds)
        secondary: "#2e3191",    // NSS Blue (deep blue)
        accent: "#ec1c24",       // NSS Red (vibrant red for accents)
        softGrey: "#F6F6F6",
        textDark: "#1A1A1A",
        // These change with the light or dark theme. Their values are in src/styles/globals.css
        page: "rgb(var(--page) / <alpha-value>)",
        band: "rgb(var(--band) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        tile: "rgb(var(--tile) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        heading: "rgb(var(--heading) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        action: "rgb(var(--action) / <alpha-value>)",
        hero: "rgb(var(--hero) / <alpha-value>)",
        foot: "rgb(var(--foot) / <alpha-value>)",
        edge: "rgb(var(--edge) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
        mark: "rgb(var(--mark) / <alpha-value>)",
        good: "rgb(var(--good) / <alpha-value>)",
        "good-tile": "rgb(var(--good-tile) / <alpha-value>)",
      },
      // Custom font family
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Marcellus', 'Georgia', 'serif'],
      },
      // Plays once when something appears
      keyframes: {
        rise: { from: { opacity: 0, transform: 'translateY(14px)' } },
      },
      animation: {
        rise: 'rise 0.5s ease-out backwards',
      },
      // Custom box shadows - Using NSS Blue. A shadow must not share its name with a colour above,
      // or Tailwind draws it in that colour
      boxShadow: {
        'soft': '0 4px 6px -1px rgba(46, 49, 145, 0.1), 0 2px 4px -1px rgba(46, 49, 145, 0.06)',
        'raised': '0 20px 25px -5px rgba(46, 49, 145, 0.15), 0 10px 10px -5px rgba(46, 49, 145, 0.08)',
      },
    },
  },
  plugins: [],
}
