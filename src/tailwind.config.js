/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0c0c0c",
        secondary: "#F2EFE9",
        tertiary: "#D1C9BC",
        neutral: "#707070",
      },
      fontFamily: {
        display: ["Bodoni Moda", "serif"],
        body: ["Hanken Grotesk", "sans-serif"],
      },
    },
  },
  plugins: [],
}