import type { Config } from "tailwindcss";

/**
 * Brand tokens. The colours were sampled from the property photographs
 * (green table linen, terracotta wood) until the official logo is supplied.
 * To re-brand, change the scales below; nothing else in the app hard-codes colours.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { 50: "#f0f7f3", 100: "#dcede3", 200: "#b9dbc8", 300: "#8ec3a7", 400: "#5ea485", 500: "#3a8668", 600: "#2a6e53", 700: "#225843", 800: "#1e4637", 900: "#19392e" },
        clay: { 50: "#fcf5ef", 100: "#f8e6d6", 200: "#f0ccaa", 300: "#e6a875", 400: "#db8043", 500: "#c9622b", 600: "#a94d22", 700: "#873d1f", 800: "#6d321f", 900: "#5a2c1d" },
        sand: { 50: "#fbf8f3", 100: "#f5efe5", 200: "#ebe1d0", 300: "#dccdb4" },
        ink: { DEFAULT: "#1d2a24", soft: "#3f4d45", mute: "#5f6d65" },
      },
      fontFamily: {
        sans: ["'Inter Variable'", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["'Fraunces Variable'", "ui-serif", "Georgia", "serif"],
      },
      boxShadow: { soft: "0 1px 2px rgba(29,42,36,.06), 0 6px 20px -8px rgba(29,42,36,.18)" },
      keyframes: {
        sheet: { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { sheet: "sheet .2s ease-out" },
    },
  },
  plugins: [],
};
export default config;
