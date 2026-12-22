import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: { 50: "#fdfaf3", 100: "#f8f1e1", 200: "#efe3c8" },
        herb: { 50: "#eef7ee", 100: "#d6ecd6", 600: "#1f7a2e", 700: "#17601f", 800: "#124d1a", 900: "#0d3a14" },
        earth: { 100: "#f1e2d3", 500: "#a8602f", 600: "#8a4a1f", 700: "#6e3a17", 900: "#3b1f0c" },
        gold: { 300: "#f7dc6f", 400: "#f3c914", 500: "#e0b400" },
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "Noto Sans", "Helvetica Neue", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
