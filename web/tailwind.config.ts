import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Lasso palette — Monad purple world + golden lasso
        base: "#0A0812", // deep near-black background
        surface: "#160D2E", // elevated cards / panels
        "surface-2": "#1C1140",
        violet: "#200052", // Monad blue-violet (gradients, borders)
        purple: "#836EF9", // Monad Purple — primary accent
        glow: "#A594FF", // bright highlight
        lavender: "#B9A9FF", // soft lines / subtle text
        gold: "#F5B056", // the lasso — warm accent for key moments
        "gold-soft": "#FFCE8A",
        ink: "#FBFAF9", // primary text
        muted: "#8B84A3", // muted text
        faint: "#6E6690", // eyebrow labels / tertiary text
        line: "#241A3A", // section dividers (purple-tinted hairline)
      },
      fontFamily: {
        // Editorial system: Syne headlines · Space Grotesk body · JetBrains Mono eyebrows
        display: ["Syne", "system-ui", "sans-serif"],
        sans: ["'Space Grotesk'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(131, 110, 249, 0.55)",
        "glow-gold": "0 0 40px -8px rgba(245, 176, 86, 0.5)",
        panel: "0 20px 60px -20px rgba(0, 0, 0, 0.7)",
      },
      backgroundImage: {
        "purple-radial":
          "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(131,110,249,0.35), transparent 60%)",
        "gold-line":
          "linear-gradient(90deg, transparent, rgba(245,176,86,0.6), transparent)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "spin-slow": "spin-slow 1.2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
