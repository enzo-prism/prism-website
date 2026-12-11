import "server-only"

import { createHash, createHmac, timingSafeEqual } from "node:crypto"

/**
 * Server-side password gate for the private Tar Heel proposal
 * (/proposals/tarheel). The password lives only in the
 * TARHEEL_PROPOSAL_PASSWORD env var, and session cookies are signed with the
 * separate TARHEEL_SESSION_SECRET. With either env var missing (or the
 * secret shorter than MIN_SECRET_LENGTH) the gate fails closed: nothing
 * unlocks. Nothing here ships to the browser.
 */

export const TARHEEL_PROPOSAL_PATH = "/proposals/tarheel"
export const TARHEEL_UNLOCK_PATH = "/proposals/tarheel/unlock"
export const TARHEEL_COOKIE_NAME = "th_proposal"
export const TARHEEL_SESSION_SECONDS = 60 * 60 * 24 * 7

const MIN_SECRET_LENGTH = 32
const MAX_FAILURES = 5
const LOCKOUT_MS = 15 * 60 * 1000

function configuredPassword(): string | null {
  const value = process.env.TARHEEL_PROPOSAL_PASSWORD
  return value && value.length > 0 ? value : null
}

function configuredSecret(): string | null {
  const value = process.env.TARHEEL_SESSION_SECRET
  return value && value.length >= MIN_SECRET_LENGTH ? value : null
}

/** Both env vars must be usable, otherwise the gate stays closed. */
function configured(): { password: string; secret: string } | null {
  const password = configuredPassword()
  const secret = configuredSecret()
  return password && secret ? { password, secret } : null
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

/**
 * The HMAC key is the independent session secret, never the password, so a
 * stolen cookie does not let anyone brute-force the password offline. The
 * password's hash is part of the signed message, so changing the password
 * still ends existing sessions.
 */
function sign(expiresAt: number, password: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(
      `tarheel-proposal-v2:${expiresAt}:${sha256(password).toString("hex")}`,
    )
    .digest("hex")
}

/** Cookie value: "<expiry epoch seconds>.<HMAC>". Never the password. */
export function createSessionValue(now = Date.now()): string | null {
  const config = configured()
  if (!config) return null
  const expiresAt = Math.floor(now / 1000) + TARHEEL_SESSION_SECONDS
  return `${expiresAt}.${sign(expiresAt, config.password, config.secret)}`
}

export function isValidSession(value: string | undefined, now = Date.now()) {
  const config = configured()
  if (!config || !value) return false
  const [expiryText, signature, ...rest] = value.split(".")
  if (rest.length > 0 || !expiryText || !signature) return false
  // Strict digits, no leading zero, so "0<expiry>" is not the same session.
  if (!/^[1-9]\d{0,11}$/.test(expiryText)) return false
  const expiresAt = Number(expiryText)
  if (expiresAt * 1000 < now) return false
  const expected = Buffer.from(
    sign(expiresAt, config.password, config.secret),
  )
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
