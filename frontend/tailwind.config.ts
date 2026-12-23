import type { Config } from "tailwindcss";
import { COLORS, RISK } from "./lib/ui";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: COLORS.canvas,
        surface: COLORS.surface,
        sunken: COLORS.sunken,
        ink: { DEFAULT: COLORS.ink, 2: COLORS.ink2, 3: COLORS.ink3 },
        line: { DEFAULT: "#dce2ec", strong: "#bcc5d6" },
        brand: { DEFAULT: COLORS.brand, deep: COLORS.brandDeep, soft: "#e8ecfc" },
        mark: { DEFAULT: COLORS.mark, soft: "#fff7cf" },
        // `text-risk-high` and `bg-risk-high-tint` match what severityMeta() returns
        risk: {
          low: { DEFAULT: RISK.low.color, tint: RISK.low.tint },
          moderate: { DEFAULT: RISK.medium.color, tint: RISK.medium.tint },
          high: { DEFAULT: RISK.high.color, tint: RISK.high.tint },
          critical: { DEFAULT: RISK.critical.color, tint: RISK.critical.tint },
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        // Only for words that come from a document
        contract: ["var(--font-contract)", "Times New Roman", "serif"],
      },
      borderRadius: { DEFAULT: "6px", md: "8px", lg: "10px", xl: "14px" },
      boxShadow: {
        raised: "0 1px 2px rgba(18,26,46,0.06), 0 8px 24px -10px rgba(18,26,46,0.18)",
        page: "0 1px 2px rgba(18,26,46,0.10), 0 28px 60px -24px rgba(10,18,60,0.45)",
      },
      maxWidth: { content: "1200px", workspace: "1360px" },
      keyframes: {
        enter: { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        sweep: { from: { backgroundSize: "0% 100%" }, to: { backgroundSize: "100% 100%" } },
        slide: { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(300%)" } },
      },
      animation: {
        enter: "enter 220ms cubic-bezier(0.2, 0.8, 0.2, 1) both",
        sweep: "sweep 700ms cubic-bezier(0.6, 0, 0.3, 1) both",
        slide: "slide 1.3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
