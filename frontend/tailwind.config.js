/**
 * Colores con soporte de opacidad (`bg-danger/10`, `border-border/70`…).
 * Cada token tiene en index.css una variable `--x-rgb` con el triplete
 * "R G B"; así Tailwind puede generar `rgb(R G B / 0.1)`. Si un color se
 * define como `var(--x)` a secas, Tailwind 3 NO genera las clases con `/NN`.
 * `primary.muted` y `border.strong` ya llevan transparencia: no usar `/NN` con ellos.
 */
const withAlpha = (name) => `rgb(var(--${name}-rgb) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: withAlpha("bg"),
          soft: withAlpha("bg-soft"),
        },
        surface: {
          DEFAULT: withAlpha("bg-surface"),
          elevated: withAlpha("bg-surface-elevated"),
        },
        border: {
          DEFAULT: withAlpha("border"),
          subtle: withAlpha("border-subtle"),
          strong: "var(--border-hover)",
        },
        primary: {
          DEFAULT: withAlpha("accent"),
          hover: withAlpha("accent-hover"),
          foreground: withAlpha("accent-ink"),
          muted: "var(--accent-muted)",
        },
        success: withAlpha("success"),
        warning: withAlpha("warning"),
        danger: withAlpha("danger"),
        text: {
          primary: withAlpha("text-primary"),
          secondary: withAlpha("text-secondary"),
          muted: withAlpha("text-muted"),
        },
      },
      maxWidth: {
        app: "36rem",
      },
      minHeight: {
        touch: "2.75rem",
      },
      minWidth: {
        touch: "2.75rem",
      },
      borderRadius: {
        xl2: "14px",
      },
      boxShadow: {
        card: "var(--card-shadow)",
        elevated: "var(--card-shadow-elevated)",
        fab: "var(--fab-shadow)",
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "var(--font-display)",
          "Space Grotesk",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "JetBrains Mono",
          "ui-monospace",
          "monospace",
        ],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        sheen: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-soft": {
          "0%, 100%": { boxShadow: "var(--fab-shadow)" },
          "50%": { boxShadow: "0 8px 40px rgba(37,99,235,0.50)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "scale-in": "scale-in 0.3s ease-out both",
        sheen: "sheen 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
        "pulse-soft": "pulse-soft 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
