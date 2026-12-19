/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        obsidian: {
          950: "#060608",
          900: "#0C0C10",
          850: "#111117",
          800: "#17171F",
        },
        volt: {
          50: "#f7ffe0",
          100: "#eeffc2",
          200: "#dcff8a",
          300: "#ceff54",
          400: "#C6FF3D",
          500: "#a3e635",
          600: "#65a30d",
          700: "#4d7c0f",
        },
      },
      boxShadow: {
        glow: "0 0 48px -12px rgba(198, 255, 61, 0.28)",
        "glow-sm": "0 0 24px -6px rgba(198, 255, 61, 0.22)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset",
      },
    },
  },
  daisyui: {
    themes: ["light", "dark"],
  },
  // eslint-disable-next-line no-undef
  plugins: [require("daisyui")],
};
