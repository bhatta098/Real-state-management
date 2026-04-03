import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}", "./lib/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#eef1ff",
          100: "#e0e5ff",
          200: "#c4ccff",
          300: "#a0adff",
          400: "#7a87f7",
          500: "#5464ee",
          600: "#3a4ed8",
          700: "#2c3cbf",
          800: "#0f2490",  // Deep navy — primary dark
          900: "#0a1870"
        },
        gold: {
          50:  "#fffdf0",
          100: "#fef7d0",
          200: "#fde98a",
          300: "#fcd549",
          400: "#f5c430",
          500: "#e8a200",  // Rich amber gold
          600: "#cc8a00",
          700: "#a87000"
        },
        canvas: {
          DEFAULT: "#f7f5f1",
          50:  "#fdfcfa",
          100: "#f7f5f1",
          200: "#ece8e0",
          300: "#ddd8ce"
        },
        surface: {
          DEFAULT: "#ffffff",
          muted: "#fafaf8",
          subtle: "#f5f3ef"
        }
      },
      boxShadow: {
        card:        "0 1px 4px rgba(15,23,42,0.04), 0 4px 16px rgba(15,23,42,0.06)",
        "card-hover":"0 8px 30px rgba(15,36,144,0.12), 0 2px 8px rgba(15,36,144,0.06)",
        premium:     "0 20px 50px rgba(15,36,144,0.15)",
        glow:        "0 0 0 4px rgba(15,36,144,0.12)",
        "glow-gold": "0 0 0 4px rgba(232,162,0,0.20)",
        inset:       "inset 0 2px 4px rgba(15,23,42,0.06)"
      },
      borderRadius: {
        "3xl": "1.5rem",
        "4xl": "2rem"
      },
      backgroundImage: {
        "navy-gradient":  "linear-gradient(135deg, #0a1870 0%, #0f2490 50%, #162d85 100%)",
        "gold-gradient":  "linear-gradient(135deg, #f5c430 0%, #e8a200 100%)",
        "hero-gradient":  "linear-gradient(135deg, #0a1870 0%, #0f2490 40%, #1a3585 100%)"
      }
    }
  },
  plugins: []
};

export default config;
