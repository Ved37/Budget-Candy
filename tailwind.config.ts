import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ==================== COLORS ====================
      colors: {
        // Cotton Candy Pinks
        pink: {
          50: "#FFF0F5",
          100: "#FFD6E7",
          200: "#FFB3D0",
          300: "#FF8FB8",
          400: "#FF6BA0",
          500: "#FF4785",
          600: "#E0306E",
          700: "#B82259",
          800: "#8C1544",
          900: "#5C0A2C",
        },
        // Lavender (Secondary Accent)
        lavender: {
          50: "#F5F0FF",
          100: "#E8D9FF",
          200: "#D4B8FF",
          300: "#BB92FF",
          400: "#A06EFF",
          500: "#8B52F5",
          600: "#7038D4",
          700: "#5526A8",
          800: "#3C1880",
          900: "#250F57",
        },
        // Mint (Positive / Income)
        mint: {
          50: "#EDFDF6",
          100: "#C9F7E3",
          200: "#97EFC8",
          300: "#5FE0A8",
          400: "#30CC8A",
          500: "#18B574",
          600: "#0D9460",
          700: "#097049",
          800: "#064D33",
          900: "#032D1E",
        },
        // Peach (Warnings / Expenses)
        peach: {
          50: "#FFF5EE",
          100: "#FFE4CC",
          200: "#FFC89A",
          300: "#FFA568",
          400: "#FF8040",
          500: "#F5621A",
          600: "#D44A0E",
          700: "#A83707",
          800: "#7C2704",
          900: "#4F1802",
        },
      },

      // ==================== BORDER RADIUS ====================
      borderRadius: {
        "radius-sm": "4px",
        "radius-md": "8px",
        "radius-lg": "14px",
        "radius-xl": "20px",
      },

      // ==================== SHADOWS ====================
      boxShadow: {
        "shadow-card":
          "0 2px 12px rgba(180, 50, 110, 0.10), 0 1px 4px rgba(180, 50, 110, 0.06)",
        "shadow-card-hover":
          "0 8px 28px rgba(180, 50, 110, 0.16), 0 3px 10px rgba(180, 50, 110, 0.10)",
        "shadow-elevated":
          "0 16px 48px rgba(140, 20, 80, 0.18), 0 6px 20px rgba(140, 20, 80, 0.12)",
        "shadow-inset": "inset 0 2px 6px rgba(140, 20, 80, 0.15)",
        "shadow-focus": "0 0 0 4px rgba(255, 107, 160, 0.22)",
        "shadow-kpi":
          "0 12px 40px rgba(180, 50, 110, 0.18), 0 4px 14px rgba(180, 50, 110, 0.10)",
      },

      // ==================== TYPOGRAPHY ====================
      fontSize: {
        "text-xs": ["11px", { lineHeight: "1" }],
        "text-sm": ["13px", { lineHeight: "1.4" }],
        "text-base": ["15px", { lineHeight: "1.4" }],
        "text-md": ["17px", { lineHeight: "1.3" }],
        "text-lg": ["20px", { lineHeight: "1.4" }],
        "text-xl": ["26px", { lineHeight: "1.15" }],
        "text-2xl": ["34px", { lineHeight: "1.0" }],
        "text-3xl": ["52px", { lineHeight: "1.0" }],
      },

      fontFamily: {
        // Display fonts
        modak: ["Modak", "sans-serif"],
        fascinate: ["Fascinate Inline", "sans-serif"],

        // UI fonts
        dyna: ["DynaPuff", "sans-serif"],
        ribeye: ["Ribeye", "sans-serif"],
        fredoka: ["Fredoka", "sans-serif"],

        // Monospace for numbers
        mono: ["DM Mono", "monospace"],
      },

      // ==================== GRADIENTS ====================
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "gradient-kpi":
          "radial-gradient(circle at 90% 10%, rgba(255, 179, 208, 0.20) 0%, #fff 60%)",
        "gradient-primary": "linear-gradient(135deg, #FF6BA0 0%, #FF4785 100%)",
        "gradient-fab": "linear-gradient(135deg, #FF6BA0, #A06EFF)",
        "gradient-progress-pink": "linear-gradient(90deg, #FF8FB8, #FF4785)",
        "gradient-progress-mint": "linear-gradient(90deg, #5FE0A8, #30CC8A)",
      },

      // ==================== TRANSITIONS ====================
      transitionTimingFunction: {
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },

      // ==================== ANIMATION ====================
      animation: {
        shimmer: "shimmer 1.4s infinite",
        "card-in": "cardIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both",
      },

      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        cardIn: {
          from: { opacity: "0", transform: "translateY(20px) scale(0.96)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
