import "server-only"

import { createHash, createHmac, timingSafeEqual } from "node:crypto"

/**
 * Server-side password gate for the private Tar Heel proposal
 * (/proposals/tarheel). The password lives only in the
 * TARHEEL_PROPOSAL_PASSWORD env var. With no env var set the gate fails
 * closed: nothing unlocks. Nothing here ships to the browser.
 */

export const TARHEEL_PROPOSAL_PATH = "/proposals/tarheel"
export const TARHEEL_UNLOCK_PATH = "/proposals/tarheel/unlock"
export const TARHEEL_COOKIE_NAME = "th_proposal"
export const TARHEEL_SESSION_SECONDS = 60 * 60 * 24 * 7

const MAX_FAILURES = 5
const LOCKOUT_MS = 15 * 60 * 1000

function configuredPassword(): string | null {
  const value = process.env.TARHEEL_PROPOSAL_PASSWORD
  return value && value.length > 0 ? value : null
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest()
}

/** Constant-time password check. False when the env var is missing. */
export function isCorrectPassword(candidate: string): boolean {
  const password = configuredPassword()
  if (!password) return false
  return timingSafeEqual(sha256(candidate), sha256(password))
}

function sign(expiresAt: number, password: string): string {
  return createHmac("sha256", `tarheel-proposal-v1:${password}`)
    .update(String(expiresAt))
    .digest("hex")
}

/** Cookie value: "<expiry epoch seconds>.<HMAC>". Never the password. */
export function createSessionValue(now = Date.now()): string | null {
  const password = configuredPassword()
  if (!password) return null
  const expiresAt = Math.floor(now / 1000) + TARHEEL_SESSION_SECONDS
  return `${expiresAt}.${sign(expiresAt, password)}`
}

export function isValidSession(value: string | undefined, now = Date.now()) {
  const password = configuredPassword()
  if (!password || !value) return false
  const [expiryText, signature, ...rest] = value.split(".")
  if (rest.length > 0 || !expiryText || !signature) return false
  if (!/^\d{1,12}$/.test(expiryText)) return false
  const expiresAt = Number(expiryText)
  if (expiresAt * 1000 < now) return false
  const expected = Buffer.from(sign(expiresAt, password))
  const actual = Buffer.from(signature)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

// Best-effort limiter: counts live in one serverless instance's memory, so it
// slows guessing rather than guaranteeing a cap across instances.
const failures = new Map<string, { count: number; resetAt: number }>()

export function isLockedOut(key: string, now = Date.now()): boolean {
  const entry = failures.get(key)
  if (!entry) return false
  if (entry.resetAt <= now) {
    failures.delete(key)
    return false
  }
  return entry.count >= MAX_FAILURES
}

export function recordFailure(key: string, now = Date.now()): void {
  const entry = failures.get(key)
  if (!entry || entry.resetAt <= now) {
    failures.set(key, { count: 1, resetAt: now + LOCKOUT_MS })
    return
  }
  entry.count += 1
}

export function clearFailures(key: string): void {
  failures.delete(key)
}
