"use client"

import { afterPageLoad } from "@/lib/after-page-load"

// Lazy-load the curated Sentry surface (utils/sentry-lean.ts) instead of the
// full `@sentry/nextjs` namespace so unused SDK features (Replay, Feedback)
// are tree-shaken out of the client chunk.
type SentryModule = typeof import("./sentry-lean")

const DEFAULT_SENTRY_DSN =
  "https://68c104f36835243619e583be41896f33@o4508365743325184.ingest.us.sentry.io/4509559921049600"

let loadedModule: SentryModule | null = null
let loadPromise: Promise<SentryModule | null> | null = null
let initPromise: Promise<SentryModule | null> | null = null
let initialized = false

export function getSentryModule(): SentryModule | null {
  return loadedModule
}

export function isSentryInitialized(): boolean {
  return initialized
}

async function loadSentryModule(): Promise<SentryModule | null> {
  if (loadedModule) return loadedModule
  if (loadPromise) return loadPromise

  loadPromise = import("./sentry-lean")
    .then((mod) => {
      loadedModule = mod
      return mod
    })
    .catch(() => null)

  return loadPromise
}

export async function initSentryClient(): Promise<SentryModule | null> {
  if (initialized) return loadedModule
  if (initPromise) return initPromise

  initPromise = loadSentryModule().then((Sentry) => {
    if (!Sentry) return null

    if (!initialized) {
      try {
        Sentry.init({
          // Honor the same env override the server/edge runtimes use
          // (sentry.server.config.ts / sentry.edge.config.ts).
          dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || DEFAULT_SENTRY_DSN,
          // 100% tracing sends a performance beacon for every session (CPU +
          // network). 10% keeps useful signal on a marketing site at a fraction
          // of the cost.
          tracesSampleRate: 0.1,
          debug: false,
        })
      } catch {
        return null
      }

      initialized = true
    }

    return Sentry
  })

  return initPromise
}

/** Errors kept from before the SDK is ready. */
const MAX_EARLY_ERRORS = 10

/**
 * Loads Sentry after the page has loaded. Until then a tiny listener keeps any
 * error, and the first one brings the SDK in at once, so nothing goes missing.
 */
export function scheduleSentryInit() {
  if (typeof window === "undefined") return
  if (initialized || initPromise) return

  const early: unknown[] = []
  const keep = (error: unknown) => {
    if (error && early.length < MAX_EARLY_ERRORS) early.push(error)
    start()
  }
  const onError = (event: ErrorEvent) => keep(event.error)
  const onRejection = (event: PromiseRejectionEvent) => keep(event.reason)

  const start = () => {
    cancel()
    void initSentryClient().then((Sentry) => {
      // From here the SDK's own handlers see every error.
      window.removeEventListener("error", onError)
      window.removeEventListener("unhandledrejection", onRejection)
      early.splice(0).forEach((error) => Sentry?.captureException(error))
    })
  }

  window.addEventListener("error", onError)
  window.addEventListener("unhandledrejection", onRejection)
  const cancel = afterPageLoad(start)
}
