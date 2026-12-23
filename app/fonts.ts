import localFont from 'next/font/local'

// Mona Sans variable: weight 400-900 and width 100-125%, the parts of its
// 200-900 and 75-125% ranges the site uses (the rest was cut from the file
// with fontTools' instancer to make the first load lighter). Headlines use the
// expanded end of the width axis (globals.css `--display-width`), body copy
// sits at 100%. Rare glyphs fall through to MonaSansExt in globals.css
// without preloading it.
export const MonaSans = localFont({
  src: './fonts/MonaSans-latin.woff2',
  variable: '--font-mona-sans',
  weight: '400 900',
  declarations: [{ prop: 'font-stretch', value: '100% 125%' }],
  // Next inserts its adjusted Arial before custom fallbacks. Put ours last
  // so it cannot intercept extended characters.
  adjustFontFallback: false,
  fallback: ['MonaSansExt', 'MonaSansAdjusted', 'sans-serif'],
})

/** Code samples only (pre, code, kbd). Never a label style. */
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
