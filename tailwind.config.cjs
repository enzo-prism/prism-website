/**
 * Kept in the kit but on no page today. Their classes stay out of the
 * stylesheet every visitor downloads; __tests__/design/stylesheet-scan.test.ts
 * fails when one of them is imported, so delete its line here to use it.
 */
const UNUSED_COMPONENTS = [
  "components/blog-skeleton.tsx",
  "components/case-studies/CaseStudyCallout.tsx",
  "components/case-studies/FounderImpactGraph.tsx",
  "components/ui/alert-dialog.tsx",
  "components/ui/alert.tsx",
  "components/ui/chat.tsx",
  "components/ui/checkbox.tsx",
  "components/ui/combobox.tsx",
  "components/ui/dropdown-menu.tsx",
  "components/ui/empty.tsx",
  "components/ui/field.tsx",
  "components/ui/hover-card.tsx",
  "components/ui/input-group.tsx",
  "components/ui/menubar.tsx",
  "components/ui/popover.tsx",
  "components/ui/progress.tsx",
  "components/ui/radio-group.tsx",
  "components/ui/scroll-area.tsx",
  "components/ui/select.tsx",
  "components/ui/separator.tsx",
  "components/ui/sheet.tsx",
  "components/ui/skeleton.tsx",
  "components/ui/step-indicator.tsx",
  "components/ui/switch.tsx",
  "components/ui/toggle-group.tsx",
  "components/ui/toggle.tsx",
]

/** @type {import("tailwindcss").Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{md,mdx,ts,tsx}",
    ...UNUSED_COMPONENTS.map((file) => `!./${file}`),
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          '"Noto Sans"',
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          '"Liberation Mono"',
          '"Courier New"',
          "monospace",
        ],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        "subtle-foreground": "var(--subtle-foreground)",
        live: "var(--live)",
        spectrum: {
          red: "var(--spectrum-red)",
          orange: "var(--spectrum-orange)",
          yellow: "var(--spectrum-yellow)",
          green: "var(--spectrum-green)",
          blue: "var(--spectrum-blue)",
          violet: "var(--spectrum-violet)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
      },
      fontSize: {
        // Make headings feel more “display” (Pixel-first).
        "3xl": ["1.8rem", { lineHeight: "1.14" }],
        "4xl": ["2.2rem", { lineHeight: "1.1" }],
        "5xl": ["2.75rem", { lineHeight: "1.06" }],
        "6xl": ["3.3rem", { lineHeight: "1.03" }],
        "7xl": ["4rem", { lineHeight: "1.02" }],
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "slow-ping": {
          "0%": { transform: "scale(1)", opacity: "0.42" },
          "75%, 100%": { transform: "scale(1.65)", opacity: "0" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.5", transform: "scale(0.94)" },
          "50%": { opacity: "1", transform: "scale(1.04)" },
        },
        waveform: {
          "0%, 100%": { transform: "scaleY(0.5)", opacity: "0.45" },
          "50%": { transform: "scaleY(1)", opacity: "1" },
        },
        "message-reveal": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shimmer-sweep": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        "draw-line": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "orbit-reverse": {
          "0%": { transform: "rotate(360deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "slow-ping": "slow-ping 3s cubic-bezier(0, 0, 0.2, 1) infinite",
        breathe: "breathe 4s ease-in-out infinite",
        "waveform-1": "waveform 1.2s ease-in-out infinite",
        "waveform-2": "waveform 1.2s ease-in-out 0.2s infinite",
        "waveform-3": "waveform 1.2s ease-in-out 0.4s infinite",
        "message-reveal": "message-reveal 180ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "shimmer-sweep": "shimmer-sweep 1.5s ease-in-out forwards",
        "draw-line": "draw-line 400ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
}
