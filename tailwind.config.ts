import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#090B0E",
        surface: {
          50: "#1E2430",
          100: "#181D26",
          200: "#13171F",
          300: "#0E1218",
          DEFAULT: "#12161E",
        },
        border: {
          subtle: "rgba(255, 255, 255, 0.06)",
          DEFAULT: "rgba(255, 255, 255, 0.1)",
          highlight: "rgba(255, 255, 255, 0.16)",
        },
        primary: {
          DEFAULT: "#2563EB",
          hover: "#1D4ED8",
          glow: "rgba(37, 99, 235, 0.25)",
        },
        emerald: {
          DEFAULT: "#10B981",
          glow: "rgba(16, 185, 129, 0.2)",
        },
        status: {
          paid: "#10B981",      // Vert
          sent: "#F59E0B",      // Orange
          draft: "#94A3B8",     // Gris
          overdue: "#EF4444",   // Rouge
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "card": "0 8px 32px 0 rgba(0, 0, 0, 0.36)",
        "glow-blue": "0 0 25px -5px rgba(37, 99, 235, 0.3)",
        "glow-emerald": "0 0 25px -5px rgba(16, 185, 129, 0.25)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      }
    },
  },
  plugins: [],
};
export default config;
