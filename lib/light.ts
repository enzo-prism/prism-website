/**
 * The lights (DESIGN.md "Daylight and darkroom"). The site opens in daylight;
 * a visitor can switch the lights off, and the choice is remembered on that
 * device. `class="dark"` on <html> is the whole state.
 */
export const LIGHT_STORAGE_KEY = 'prism_lights'
export const LIGHT_EVENT = 'prism:lights'

export type LightState = 'on' | 'off'

/**
 * What the browser paints around the page: `--background` for each paper. The
 * day color is one meta tag per width (app/layout.tsx), because phones use a
 * brighter paper; each tag keeps its own in `data-day`.
 */
export const DAY_THEME_COLORS = [
  { media: '(max-width: 767px)', color: '#f3f5f8' },
  { media: '(min-width: 768px)', color: '#e4e7ec' },
] as const
export const NIGHT_THEME_COLOR = '#050607'

/**
 * Both papers are ours, so the browser must not make its own. Without `only`,
 * Safari 27.3 (Adaptive Dark Mode) and Chrome on Android (Auto Dark Theme)
 * repaint the day for visitors whose phone is dark: the paper and some words
 * turn, the canvas and the prism stills cannot, and the page ends up half and
 * half. `only` opts out. Keep it on every `color-scheme` in the CSS as well.
 */
export const DAY_COLOR_SCHEME = 'light only'
export const NIGHT_COLOR_SCHEME = 'dark only'

/** Runs in <head> before first paint. */
export const LIGHT_SCRIPT = `try{if(localStorage.getItem('${LIGHT_STORAGE_KEY}')==='off'){document.documentElement.classList.add('dark');document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content='${NIGHT_THEME_COLOR}'});document.querySelectorAll('meta[name="color-scheme"]').forEach(function(m){m.content='${NIGHT_COLOR_SCHEME}'})}}catch(e){}`

/**
 * Also in <head>: marks touch screens for the hover rules in app/globals.css.
 * Doing it here, not after load, saves restyling the whole page.
 */
export const TOUCH_SCRIPT = `if('ontouchstart' in window||navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches)document.documentElement.classList.add('touch-device')`
