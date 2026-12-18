import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "oklch(var(--background) / <alpha-value>)",
        foreground: "oklch(var(--foreground) / <alpha-value>)",
        header: "var(--glass)",
        search: "var(--glass)",
        footer: "var(--glass)",
        card: {
          DEFAULT: "var(--glass)",
          hover: "var(--card-hover-bg)",
        },
        tile: "var(--tile-bg)",
        input: "var(--input-bg)",
        code: "var(--tile-bg)",
        border: "var(--glass-border)",

        primary: {
          DEFAULT: "oklch(var(--primary) / <alpha-value>)",
          hover: "oklch(var(--primary-hover) / <alpha-value>)",
          foreground: "oklch(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: "var(--secondary-bg)",



        muted: {
          foreground: "oklch(var(--muted-foreground) / <alpha-value>)",
        },
        accent: "oklch(var(--accent) / <alpha-value>)",
        success: "oklch(var(--success) / <alpha-value>)",
        warning: "oklch(var(--warning) / <alpha-value>)",
        destructive: "oklch(var(--destructive) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Satoshi", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "var(--radius)",
        xl: "12px",
        "2xl": "12px",
      },
      transitionTimingFunction: {
        binwoken: "cubic-bezier(0.22, 0.61, 0.22, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
