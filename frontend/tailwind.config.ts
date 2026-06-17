import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#080c15",
        surface: "#0d1421",
        "surface-2": "#111927",
        accent: "#7c5cfc",
        "accent-dim": "rgba(124,92,252,0.12)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(124,92,252,0.25)",
        "glow-lg": "0 0 40px rgba(124,92,252,0.3)",
        "glow-sm": "0 0 12px rgba(124,92,252,0.18)",
      },
      borderColor: {
        subtle: "rgba(255,255,255,0.07)",
        accent: "rgba(124,92,252,0.45)",
      },
      animation: {
        "fade-up": "fadeUp 0.45s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fadeIn 0.35s ease both",
        "glow-pulse": "glowPulse 2.5s ease-in-out infinite",
        "spin-smooth": "spinSmooth 0.9s linear infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        glowPulse: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(124,92,252,0)" },
          "50%":      { boxShadow: "0 0 20px 2px rgba(124,92,252,0.18)" },
        },
        spinSmooth: {
          to: { transform: "rotate(360deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
