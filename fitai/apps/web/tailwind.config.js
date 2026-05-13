/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1E3A5F",
        accent: "#2E6DA4",
        "dash-bg": "#050a12",
        "dash-surface": "#0d1520",
        "dash-card": "#111c2c",
        "dash-border": "#1e2d42",
        "dash-muted": "#4b6080",
        neon: "#38bdf8",
      },
    },
  },
  plugins: [],
};
