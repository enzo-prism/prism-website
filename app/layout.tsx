import type { Metadata, Viewport } from "next"
import { GeistMono, MonaSans } from "./fonts"
import type React from "react"
import { Suspense } from "react"
import "./globals.css"
// Import the schema components
import { GlobalSchemaGraph } from "@/components/schema-markup"
import { BLOG_FEED_ALTERNATE } from "@/lib/seo/rules"
import RuntimeClientShell from "@/components/runtime-client-shell"
import SkipToContent from "@/components/skip-to-content"
import {
  DAY_COLOR_SCHEME,
  DAY_THEME_COLORS,
  LIGHT_SCRIPT,
  TOUCH_SCRIPT,
} from "@/lib/light"
import { INTERNAL_TRAFFIC_SCRIPT } from "@/lib/internal-traffic"
import { LightField } from "@/components/light/light-field"
import { LoopVisibility } from "@/components/prism/loop-visibility"
import { SpeedInsights } from "@vercel/speed-insights/next"
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  buildAbsoluteTitle,
  buildMinimalDescription,
} from "@/lib/seo/rules"

const DEFAULT_TITLE = buildAbsoluteTitle("Website design, SEO + ads")
const DEFAULT_DESCRIPTION = buildMinimalDescription("Website design, SEO + ads")

export const metadata: Metadata = {
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "https://www.design-prism.com",
    siteName: "Prism",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_IMAGE_ALT,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  icons: {
    icon: [
      {
        url: "/favicon-rounded.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/favicon-rounded.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
    apple: {
      url: "/favicon-rounded.png",
      sizes: "180x180",
      type: "image/png",
    },
  },
  alternates: {
    // Machine-readable company/proof snapshot for AI answer engines, and the
    // blog feed so readers and crawlers can find new posts from any page.
    types: {
      "application/json": [
        { url: "/ai-data.json", title: "Prism company and proof data (JSON)" },
      ],
      "application/rss+xml": [BLOG_FEED_ALTERNATE],
    },
  },
  metadataBase: new URL("https://www.design-prism.com"),
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  // Pinch-zoom intentionally left enabled (WCAG 1.4.4). Inputs are >=16px so
  // iOS focus-zoom is not a concern.
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`m-0 p-0 w-full ${MonaSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Paint the floor before the stylesheets arrive, then apply the
          visitor's saved light (components/light/light-switch.tsx) before the
          first frame, so neither state ever flashes the other. */}
        <style>{`html{background-color:#e4e7ec;color-scheme:light only}@media(max-width:767px){html:not(.dark){background-color:#f3f5f8}}html.dark{background-color:#050607;color-scheme:dark only}`}</style>
        <script
          dangerouslySetInnerHTML={{ __html: `${LIGHT_SCRIPT};${TOUCH_SCRIPT};${INTERNAL_TRAFFIC_SCRIPT}` }}
        />
        {/* viewport is defined via metadata.viewport to avoid duplicates */}
        {/* Add mobile-specific meta tags for better scrolling */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="color-scheme" content={DAY_COLOR_SCHEME} />
        {DAY_THEME_COLORS.map(({ media, color }) => (
          <meta
            key={media}
            name="theme-color"
            media={media}
            content={color}
            data-day={color}
          />
        ))}
        {/* YouTube Embed Handler */}
        {/* YouTube embeds are now handled natively with iframe - no custom JavaScript needed */}
        {/* Preconnect to Cloudinary for faster image/video loading */}
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      {/* Fonts are wired via CSS variables on <html>; Tailwind's `font-sans` / `font-mono`
        resolve via `--font-sans` / `--font-mono` in `app/globals.css`.
      */}
      <body className="m-0 p-0 w-full min-h-svh font-sans antialiased">
        <SkipToContent />
        <GlobalSchemaGraph />
        <RuntimeClientShell />
        {children}
        <LoopVisibility />
        <LightField />
        <SpeedInsights />
      </body>
    </html>
  )
}
