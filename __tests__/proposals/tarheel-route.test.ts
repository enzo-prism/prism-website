/**
 * @jest-environment node
 */
jest.mock("server-only", () => ({}))

import { NextRequest, type NextResponse } from "next/server"

import { POST } from "@/app/proposals/tarheel/unlock/route"
import {
  TARHEEL_COOKIE_NAME,
  clearFailures,
  isValidSession,
} from "@/lib/proposals/tarheel-gate"

const PASSWORD = "correct-horse"
const SECRET = "s".repeat(40)
const URL_UNLOCK = "https://www.design-prism.com/proposals/tarheel/unlock"

function post(
  password: string,
  headers: Record<string, string> = {},
): Promise<NextResponse> {
  const body = new FormData()
  body.set("password", password)
  return POST(
    new NextRequest(URL_UNLOCK, {
      method: "POST",
      body,
      headers: { host: "www.design-prism.com", ...headers },
    }),
  )
}

const location = (response: Response) =>
  new URL(response.headers.get("location") as string)

beforeEach(() => {
  process.env.TARHEEL_PROPOSAL_PASSWORD = PASSWORD
  process.env.TARHEEL_SESSION_SECRET = SECRET
  for (const key of ["198.51.100.1", "198.51.100.2", "unknown"]) {
    clearFailures(key)
  }
})

describe("POST /proposals/tarheel/unlock", () => {
  it("sets an HttpOnly, Secure, Lax cookie scoped to the proposal on success", async () => {
    const response = await post(PASSWORD)
    expect(response.status).toBe(303)
    expect(location(response).pathname).toBe("/proposals/tarheel")
    expect(location(response).search).toBe("")

    const cookie = response.cookies.get(TARHEEL_COOKIE_NAME)
    expect(cookie).toBeDefined()
    expect(cookie?.httpOnly).toBe(true)
    expect(cookie?.secure).toBe(true)
    expect(cookie?.sameSite).toBe("lax")
    expect(cookie?.path).toBe("/proposals/tarheel")
    expect(cookie?.maxAge).toBe(60 * 60 * 24 * 7)
    expect(cookie?.value).not.toContain(PASSWORD)
    expect(isValidSession(cookie?.value)).toBe(true)

    const header = response.headers.get("set-cookie") ?? ""
    expect(header).toMatch(/HttpOnly/i)
    expect(header).toMatch(/Secure/i)
    expect(header).toMatch(/SameSite=lax/i)
    expect(header).toMatch(/Path=\/proposals\/tarheel/)
  })

  it("rejects a wrong password with a 303 back to the gate and no cookie", async () => {
    const response = await post("nope")
    expect(response.status).toBe(303)
    expect(location(response).pathname).toBe("/proposals/tarheel")
    expect(location(response).search).toBe("?error=wrong")
    expect(response.headers.get("set-cookie")).toBeNull()
  })

  it("does not unlock when the session secret is missing", async () => {
    delete process.env.TARHEEL_SESSION_SECRET
    const response = await post(PASSWORD)
    expect(location(response).search).toBe("?error=wrong")
    expect(response.headers.get("set-cookie")).toBeNull()
  })

  it("locks out by the first x-forwarded-for address only", async () => {
    for (let i = 0; i < 5; i += 1) {
      await post("nope", { "x-forwarded-for": "198.51.100.1, 10.0.0.1" })
    }
    const locked = await post(PASSWORD, { "x-forwarded-for": "198.51.100.1" })
    expect(location(locked).search).toBe("?error=locked")
    expect(locked.headers.get("set-cookie")).toBeNull()

    const other = await post(PASSWORD, { "x-forwarded-for": "198.51.100.2" })
    expect(location(other).search).toBe("")
    expect(other.cookies.get(TARHEEL_COOKIE_NAME)).toBeDefined()
  })

  it("rejects a cross-origin POST even with the right password", async () => {
    const response = await post(PASSWORD, { origin: "https://evil.example" })
    expect(response.status).toBe(303)
    expect(location(response).search).toBe("?error=wrong")
    expect(response.headers.get("set-cookie")).toBeNull()
  })

  it("accepts a same-origin POST", async () => {
    const response = await post(PASSWORD, {
      origin: "https://www.design-prism.com",
    })
    expect(location(response).search).toBe("")
    expect(response.cookies.get(TARHEEL_COOKIE_NAME)).toBeDefined()
  })
})
