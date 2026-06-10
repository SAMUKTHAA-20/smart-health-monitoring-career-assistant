/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable dark mode by adding class 'dark' to html
  theme: {
    extend: {
      colors: {
        primary: "#10b981",
        secondary: "#3b82f6",
        darkBg: "#0f172a",
        darkCard: "#1e293b",
        lightCard: "#ffffff"
      }
    },
  },
  plugins: [],
}
