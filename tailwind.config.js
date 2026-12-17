/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Editorial palette inspired by quiet-growth (paper, ink, navy accent)
        paper: "#F7F6F3",
        cream: "#EFEDE8",
        surface: "#FFFFFF",
        line: "#E6E3DD",
        ink: { DEFAULT: "#111111", soft: "#6B6A66", faint: "#9C9A94" },
        accent: { DEFAULT: "#1F3A5F", soft: "#E8EDF4", dark: "#152A46" },
        night: { DEFAULT: "#0E0F10", raised: "#17181A", line: "#26282B" },
        sage: "#A9BCD6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        serif: ["Newsreader", "Georgia", "Cambria", "Times New Roman", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(17,17,17,.04), 0 1px 1px rgba(17,17,17,.03)",
        pop: "0 12px 40px -12px rgba(17,17,17,.25), 0 2px 6px rgba(17,17,17,.06)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "sheet-up": {
          from: { opacity: "0", transform: "translateY(16px) scale(.985)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        toast: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 160ms ease-out both",
        "sheet-up": "sheet-up 260ms cubic-bezier(0.16, 1, 0.3, 1) both",
        rise: "rise 420ms cubic-bezier(0.16, 1, 0.3, 1) both",
        toast: "toast 240ms cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};
