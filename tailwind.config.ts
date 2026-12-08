import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        line: "var(--line)",
        panel: "var(--panel)",
        text: "var(--text)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        accent2: "var(--accent2)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["Playfair Display", "Georgia", "serif"],
        heading: ["Redaction", "Instrument Serif", "Georgia", "serif"],
        display: ["Sohne", "Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 6px 18px -10px var(--accent)",
      },
      borderRadius: {
        "2xl": "1rem",
        panel: "10.8px",
        btn: "8.4px",
        card: "12px",
      },
      maxWidth: {
        container: "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
