import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          950: "#030d06",
          900: "#071a0d",
          800: "#0a2310",
          700: "#0f3318",
          600: "#155c25",
          500: "#1a7a30",
          400: "#22a040",
          300: "#34c759",
          200: "#7edc9a",
          100: "#bbf0ca",
          50: "#e8fbed",
        },
        ocean: {
          900: "#03111f",
          800: "#061d30",
          700: "#092d49",
          600: "#0d4270",
          500: "#1261a0",
          400: "#1a7fd4",
          300: "#3ba0ef",
          200: "#7ac4f8",
          100: "#bde0fc",
        },
        sky: "#7ec8e3",
        leaf: "#4ade80",
        moss: "#166534",
      },
      animation: {
        "spin-slow": "spin 30s linear infinite",
        "spin-medium": "spin 15s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 3s ease-in-out infinite",
        "orbit": "orbit 12s linear infinite",
        "orbit-reverse": "orbit 18s linear infinite reverse",
        "shimmer": "shimmer 2s linear infinite",
        "earth-rotate": "earth-rotate 40s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.05)" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg) translateX(120px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(120px) rotate(-360deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "earth-rotate": {
          "0%": { backgroundPosition: "0% center" },
          "100%": { backgroundPosition: "200% center" },
        },
      },
      backgroundImage: {
        "earth-gradient": "radial-gradient(ellipse at 30% 30%, #1a7a30 0%, #0d4270 40%, #03111f 100%)",
        "glow-green": "radial-gradient(circle, rgba(74,222,128,0.15) 0%, transparent 70%)",
        "glow-blue": "radial-gradient(circle, rgba(59,160,239,0.15) 0%, transparent 70%)",
      },
    },
  },
  plugins: [],
};

export default config;
