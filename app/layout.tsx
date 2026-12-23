import type { Metadata, Viewport } from "next"
import { GeistMono, MonaSans } from "./fonts"
import Script from "next/script"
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
import { LightField } from "@/components/light/light-field"
import { LoopVisibility } from "@/components/prism/loop-visibility"
import { SpeedInsights } from "@vercel/speed-insights/next"
import {
  GA_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  IS_ANALYTICS_ENABLED,
} from "@/lib/constants"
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
          dangerouslySetInnerHTML={{ __html: `${LIGHT_SCRIPT};${TOUCH_SCRIPT}` }}
        />
        {IS_ANALYTICS_ENABLED && (
          <>
            {/* Google tag (gtag.js) */}
            {/* afterInteractive (not lazyOnload): gtag.js must load promptly so
              queued page_view / generate_lead / Google Ads conversion hits in
              dataLayer actually flush. lazyOnload waits for browser idle after
              full load, so fast-bouncing visitors and pre-idle conversions were
              silently dropped. gtag.js is async and non-render-blocking, so the
              LCP cost is negligible while data capture becomes reliable. */}
            <Script
              id="ga-loader"
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            />
            <Script
              id="ga-config"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  // Runtime host gate. IS_ANALYTICS_ENABLED is decided at build
                  // time and is true for a local production build, so without
                  // this the config calls below fire real GA4 + Google Ads hits
                  // from localhost. Keep in sync with isAnalyticsReportingHost
                  // in lib/constants.ts.
                  (function(){
                    // Plain string checks, deliberately no regex: this source
                    // passes through a template literal and then HTML/RSC
                    // escaping, and a backslash that survives one layer but not
                    // the other fails open, which is the direction that
                    // silently pollutes the live property.
                    var h = (location.hostname || '').toLowerCase();
                    var lan = h.indexOf('192.168.') === 0
                      || h.indexOf('10.') === 0
                      || h.indexOf('172.') === 0;
                    if (!h
                      || h === 'localhost' || h === '127.0.0.1'
                      || h === '0.0.0.0' || h === '::1'
                      || h.slice(-6) === '.local'
                      || lan) {
                      return;
                    }
                    // Internal traffic opt-out: ?internal=1 marks this browser,
                    // ?internal=0 clears it. Keep in sync with
                    // lib/internal-traffic.ts. Plain string checks, as above.
                    var internal = new URLSearchParams(location.search).get('internal');
                    try {
                      if (internal === '1') {
                        localStorage.setItem('prism_internal', '1');
                      } else if (internal === '0') {
                        localStorage.removeItem('prism_internal');
                      }
                      if (localStorage.getItem('prism_internal') === '1') return;
                    } catch (e) { if (internal === '1') return; }
                  window.dataLayer = window.dataLayer || [];
                  // Assign onto window explicitly: this now runs inside the
                  // host-gate IIFE, so a bare function declaration would no
                  // longer create the global that gtag.js and utils/analytics
                  // both rely on.
                  function gtag(){window.dataLayer.push(arguments);}
                  window.gtag = gtag;
                  // Consent Mode v2: set defaults before any config call.
                  // US-focused traffic: granted by default, so full collection.
                  // NOTE this does NOT enable EEA conversion modeling. That needs a
                  // real CMP emitting a denied-to-granted consent update, which the
                  // site does not have. It also has no region scoping, so EEA/UK
                  // visitors are not handled compliantly. See docs/analytics.md step 8.
                  gtag('consent', 'default', {
                    ad_storage: 'granted',
                    ad_user_data: 'granted',
                    ad_personalization: 'granted',
                    analytics_storage: 'granted',
                  });
                  gtag('js', new Date());
                  gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });
                  gtag('config', '${GOOGLE_ADS_ID}');
                  })();
                `,
              }}
            />
          </>
        )}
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
