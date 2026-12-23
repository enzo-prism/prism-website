'use client'

import { useSyncExternalStore } from 'react'

import {
  DAY_COLOR_SCHEME,
  LIGHT_EVENT,
  LIGHT_STORAGE_KEY,
  NIGHT_COLOR_SCHEME,
  NIGHT_THEME_COLOR,
  type LightState,
} from '@/lib/light'

const read = (): LightState =>
  document.documentElement.classList.contains('dark') ? 'off' : 'on'

const subscribe = (notify: () => void) => {
  window.addEventListener(LIGHT_EVENT, notify)
  return () => window.removeEventListener(LIGHT_EVENT, notify)
}

/** The current light, "on" during server render (the default). */
export function useLights(): LightState {
  return useSyncExternalStore(subscribe, read, () => 'on')
}

function applyLights(next: LightState) {
  document.documentElement.classList.toggle('dark', next === 'off')
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.content =
        next === 'off' ? NIGHT_THEME_COLOR : (meta.dataset.day ?? meta.content)
    })
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="color-scheme"]')
    .forEach((meta) => {
      meta.content = next === 'off' ? NIGHT_COLOR_SCHEME : DAY_COLOR_SCHEME
    })
  try {
    localStorage.setItem(LIGHT_STORAGE_KEY, next)
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
  window.dispatchEvent(new Event(LIGHT_EVENT))
}

/**
 * Flip the lights. Where the browser can, the new state opens as a circle
 * from the control that was pressed; otherwise (and for reduced motion) it
 * simply changes.
 */
export function toggleLights(origin?: DOMRect) {
  const next: LightState = read() === 'on' ? 'off' : 'on'
  const root = document.documentElement
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  if (reduced || typeof document.startViewTransition !== 'function') {
    applyLights(next)
    return
  }

  const x = origin ? origin.left + origin.width / 2 : window.innerWidth / 2
  const y = origin ? origin.top + origin.height / 2 : 0
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )
  root.style.setProperty('--light-x', `${x}px`)
  root.style.setProperty('--light-y', `${y}px`)
  root.style.setProperty('--light-r', `${radius}px`)
  root.dataset.lightsChanging = ''

  const transition = document.startViewTransition(() => applyLights(next))
  transition.finished.finally(() => {
    delete root.dataset.lightsChanging
  })
}
