jest.mock("server-only", () => ({}))

import { createHash, createHmac } from "node:crypto"

import {
  createSessionValue,
  isCorrectPassword,
  isLockedOut,
  isValidSession,
  recordFailure,
} from "@/lib/proposals/tarheel-gate"

const ORIGINAL_PASSWORD = process.env.TARHEEL_PROPOSAL_PASSWORD
const ORIGINAL_SECRET = process.env.TARHEEL_SESSION_SECRET
const PASSWORD = "correct-horse"
const SECRET = "s".repeat(40)

const sha256hex = (value: string) =>
  createHash("sha256").update(value).digest("hex")

/** Builds a cookie the way an attacker (or the server) would sign it. */
function forge(
  expiresAt: number | string,
  key: string,
  password: string,
  version = "v2",
) {
  const message =
    version === "v2"
      ? `tarheel-proposal-v2:${expiresAt}:${sha256hex(password)}`
      : `tarheel-proposal-v1:${password}`
  const signature = createHmac("sha256", key)
    .update(version === "v2" ? message : String(expiresAt))
    .digest("hex")
  return `${expiresAt}.${signature}`
}

beforeEach(() => {
  process.env.TARHEEL_PROPOSAL_PASSWORD = PASSWORD
  process.env.TARHEEL_SESSION_SECRET = SECRET
})

afterAll(() => {
  if (ORIGINAL_PASSWORD === undefined) delete process.env.TARHEEL_PROPOSAL_PASSWORD
  else process.env.TARHEEL_PROPOSAL_PASSWORD = ORIGINAL_PASSWORD
  if (ORIGINAL_SECRET === undefined) delete process.env.TARHEEL_SESSION_SECRET
  else process.env.TARHEEL_SESSION_SECRET = ORIGINAL_SECRET
})

describe("tarheel proposal gate", () => {
  it("accepts only the configured password", () => {
    expect(isCorrectPassword(PASSWORD)).toBe(true)
    expect(isCorrectPassword(`${PASSWORD} `)).toBe(false)
    expect(isCorrectPassword("wrong")).toBe(false)
  })

  it("fails closed for passwords when the password env var is missing", () => {
    delete process.env.TARHEEL_PROPOSAL_PASSWORD
    expect(isCorrectPassword("anything")).toBe(false)
    expect(isCorrectPassword("")).toBe(false)
    expect(createSessionValue()).toBeNull()
  })

  it("issues a signed session that never contains the password", () => {
    const value = createSessionValue()
    expect(value).toMatch(/^\d+\.[0-9a-f]{64}$/)
    expect(value).not.toContain(PASSWORD)
    expect(isValidSession(value ?? undefined)).toBe(true)
  })

  it("rejects tampered, expired, and re-keyed sessions", () => {
    const now = Date.now()
    const value = createSessionValue(now) as string
    const [expiry, signature] = value.split(".")
    expect(isValidSession(`${Number(expiry) + 1000}.${signature}`, now)).toBe(false)
    expect(isValidSession(`${expiry}.${"0".repeat(64)}`, now)).toBe(false)
    expect(isValidSession(value, now + 8 * 24 * 60 * 60 * 1000)).toBe(false)
    expect(isValidSession("garbage")).toBe(false)
    expect(isValidSession(undefined)).toBe(false)
    process.env.TARHEEL_PROPOSAL_PASSWORD = "changed"
    expect(isValidSession(value, now)).toBe(false)
    process.env.TARHEEL_PROPOSAL_PASSWORD = PASSWORD
    process.env.TARHEEL_SESSION_SECRET = "t".repeat(40)
    expect(isValidSession(value, now)).toBe(false)
  })

  it("rejects an expiry with a leading zero", () => {
    const now = Date.now()
    const value = createSessionValue(now) as string
    const [expiry] = value.split(".")
    const padded = `0${expiry}`
    expect(isValidSession(forge(padded, SECRET, PASSWORD), now)).toBe(false)
  })

  it("does not accept a cookie signed with the password as the key", () => {
    const expiry = Math.floor(Date.now() / 1000) + 3600
    expect(isValidSession(forge(expiry, PASSWORD, PASSWORD))).toBe(false)
    expect(
      isValidSession(forge(expiry, `tarheel-proposal-v1:${PASSWORD}`, PASSWORD, "v1")),
    ).toBe(false)
  })

  describe("unset password env var (SF2)", () => {
    it.each([
      ["missing", undefined],
      ["empty", ""],
    ])("rejects a validly signed cookie when the password is %s", (_, value) => {
      const expiry = Math.floor(Date.now() / 1000) + 3600
      // Cookies an attacker could mint if the unset password were treated as
      // "", "undefined", or as the secret itself.
      const forged = [
        forge(expiry, SECRET, ""),
        forge(expiry, SECRET, "undefined"),
        forge(expiry, "", ""),
        forge(expiry, "undefined", "undefined"),
      ]
      if (value === undefined) delete process.env.TARHEEL_PROPOSAL_PASSWORD
      else process.env.TARHEEL_PROPOSAL_PASSWORD = value
      for (const cookie of forged) expect(isValidSession(cookie)).toBe(false)
      expect(isValidSession(createSessionValue() ?? undefined)).toBe(false)
    })
  })

  describe("unset or weak session secret (SF1, SF2)", () => {
    it.each([
      ["missing", undefined],
      ["empty", ""],
      ["too short", "short-secret"],
    ])("rejects a validly signed cookie when the secret is %s", (_, value) => {
      const expiry = Math.floor(Date.now() / 1000) + 3600
      const forged = [
        forge(expiry, "", PASSWORD),
        forge(expiry, "undefined", PASSWORD),
        forge(expiry, "short-secret", PASSWORD),
        forge(expiry, PASSWORD, PASSWORD),
      ]
      if (value === undefined) delete process.env.TARHEEL_SESSION_SECRET
      else process.env.TARHEEL_SESSION_SECRET = value
      for (const cookie of forged) expect(isValidSession(cookie)).toBe(false)
      expect(createSessionValue()).toBeNull()
    })
  })

  it("locks a client out after repeated failures", () => {
    const key = "203.0.113.9"
    for (let i = 0; i < 5; i += 1) recordFailure(key)
    expect(isLockedOut(key)).toBe(true)
    expect(isLockedOut("203.0.113.10")).toBe(false)
  })
})
