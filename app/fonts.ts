import localFont from 'next/font/local'

// Keep all weights, kerning and hinting. Rare glyphs fall through to the
// original Geist faces declared in globals.css without preloading them.
export const GeistSans = localFont({
  src: './fonts/Geist-latin.woff2',
  variable: '--font-geist-sans',
  weight: '100 900',
  // Next inserts its adjusted Arial before custom fallbacks. Put it last
  // so it cannot intercept extended characters supported by full Geist.
  adjustFontFallback: false,
  fallback: ['GeistFull', 'GeistAdjusted', 'sans-serif'],
})
export const GeistMono = localFont({
  src: './fonts/GeistMono-latin.woff2',
  preload: false,
  variable: '--font-geist-mono',
  weight: '100 900',
  adjustFontFallback: false,
  fallback: [
    'GeistMonoFull',
    'ui-monospace',
    'SFMono-Regular',
    'Roboto Mono',
    'Menlo',
    'Monaco',
    'Liberation Mono',
    'DejaVu Sans Mono',
    'Courier New',
    'monospace',
  ],
})
