/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1E3A5F",
        accent: "#2E6DA4",
      },
    },
  },
  plugins: [],
};
