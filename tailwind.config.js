/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'orange-main': '#FF7900', // Color corporativo Orange
      }
    },
  },
  plugins: [],
}