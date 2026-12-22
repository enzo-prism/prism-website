/**
 * The lights (DESIGN.md "Daylight and darkroom"). The site opens in daylight;
 * a visitor can switch the lights off, and the choice is remembered on that
 * device. `class="dark"` on <html> is the whole state.
 */
export const LIGHT_STORAGE_KEY = 'prism_lights'
export const LIGHT_EVENT = 'prism:lights'

export type LightState = 'on' | 'off'

export const LIGHT_THEME_COLOR: Record<LightState, string> = {
  // Browsers paint this around the page on phones: the phone background.
  on: '#f3f5f8',
  off: '#050607',
}

/** Runs in <head> before first paint. */
export const LIGHT_SCRIPT = `try{if(localStorage.getItem('${LIGHT_STORAGE_KEY}')==='off'){document.documentElement.classList.add('dark');var m=document.querySelector('meta[name="theme-color"]');if(m)m.content='${LIGHT_THEME_COLOR.off}'}}catch(e){}`
