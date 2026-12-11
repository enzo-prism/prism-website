jest.mock("server-only", () => ({}))

import {
  createSessionValue,
  isCorrectPassword,
  isLockedOut,
  isValidSession,
  recordFailure,
} from "@/lib/proposals/tarheel-gate"

const ORIGINAL = process.env.TARHEEL_PROPOSAL_PASSWORD

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.TARHEEL_PROPOSAL_PASSWORD
  else process.env.TARHEEL_PROPOSAL_PASSWORD = ORIGINAL
})

describe("tarheel proposal gate", () => {
  it("fails closed when the env var is missing", () => {
    delete process.env.TARHEEL_PROPOSAL_PASSWORD
    expect(isCorrectPassword("anything")).toBe(false)
    expect(isCorrectPassword("")).toBe(false)
    expect(createSessionValue()).toBeNull()
    expect(isValidSession("9999999999.abc")).toBe(false)
  })

  it("accepts only the configured password", () => {
    process.env.TARHEEL_PROPOSAL_PASSWORD = "correct-horse"
    expect(isCorrectPassword("correct-horse")).toBe(true)
    expect(isCorrectPassword("correct-horse ")).toBe(false)
    expect(isCorrectPassword("wrong")).toBe(false)
  })

  it("issues a signed session that never contains the password", () => {
    process.env.TARHEEL_PROPOSAL_PASSWORD = "correct-horse"
    const value = createSessionValue()
    expect(value).toMatch(/^\d+\.[0-9a-f]{64}$/)
    expect(value).not.toContain("correct-horse")
    expect(isValidSession(value ?? undefined)).toBe(true)
  })

  it("rejects tampered, expired, and re-keyed sessions", () => {
    process.env.TARHEEL_PROPOSAL_PASSWORD = "correct-horse"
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
  })

  it("locks a client out after repeated failures", () => {
    const key = "203.0.113.9"
    for (let i = 0; i < 5; i += 1) recordFailure(key)
    expect(isLockedOut(key)).toBe(true)
    expect(isLockedOut("203.0.113.10")).toBe(false)
  })
})
