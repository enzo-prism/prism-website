type IdleWindow = Window &
  typeof globalThis & {
    requestIdleCallback?: (
      callback: () => void,
      options?: { timeout: number },
    ) => number
    cancelIdleCallback?: (handle: number) => void
  }

/** Longest a stalled image or script may hold the work back. */
const LOAD_WAIT_MS = 6000

/**
 * Runs `callback` once the page has finished loading and the browser is idle,
 * so work nobody is waiting for never competes with the first screen. Returns
 * a cancel function.
 */
export function afterPageLoad(callback: () => void, idleTimeout = 2500) {
  if (typeof window === 'undefined') return () => {}

  const idleWindow = window as IdleWindow
  let idle: number | undefined
  let timer: number | undefined
  let done = false

  const run = () => {
    if (done) return
    done = true
    callback()
  }
  const whenIdle = () => {
    window.removeEventListener('load', whenIdle)
    window.clearTimeout(timer)
    if (idleWindow.requestIdleCallback) {
      idle = idleWindow.requestIdleCallback(run, { timeout: idleTimeout })
    } else {
      // Safari has no idle callback: let the load event finish first.
      timer = window.setTimeout(run, 200)
    }
  }

  if (document.readyState === 'complete') {
    whenIdle()
  } else {
    window.addEventListener('load', whenIdle)
    timer = window.setTimeout(whenIdle, LOAD_WAIT_MS)
  }

  return () => {
    done = true
    window.removeEventListener('load', whenIdle)
    window.clearTimeout(timer)
    if (idle !== undefined) idleWindow.cancelIdleCallback?.(idle)
  }
}
