import { NextResponse, type NextRequest } from "next/server"

import {
  TARHEEL_COOKIE_NAME,
  TARHEEL_PROPOSAL_PATH,
  TARHEEL_SESSION_SECONDS,
  clearFailures,
  createSessionValue,
  isCorrectPassword,
  isLockedOut,
  recordFailure,
} from "@/lib/proposals/tarheel-gate"

export const dynamic = "force-dynamic"

const FAILURE_DELAY_MS = 400

function back(request: NextRequest, error?: "wrong" | "locked") {
  const url = request.nextUrl.clone()
  url.pathname = TARHEEL_PROPOSAL_PATH
  url.search = error ? `?error=${error}` : ""
  // 303 turns the POST into a GET of the gate or the unlocked page.
  return NextResponse.redirect(url, 303)
}

export async function POST(request: NextRequest) {
  const key =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"

  if (isLockedOut(key)) return back(request, "locked")

  let candidate = ""
  try {
    const form = await request.formData()
    const value = form.get("password")
    candidate = typeof value === "string" ? value.slice(0, 200) : ""
  } catch {
    // Malformed body counts as a wrong password.
  }

  const session = isCorrectPassword(candidate) ? createSessionValue() : null
  if (!session) {
    recordFailure(key)
    await new Promise((resolve) => setTimeout(resolve, FAILURE_DELAY_MS))
    return back(request, "wrong")
  }

  clearFailures(key)
  const response = back(request)
  response.cookies.set({
    name: TARHEEL_COOKIE_NAME,
    value: session,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: TARHEEL_PROPOSAL_PATH,
    maxAge: TARHEEL_SESSION_SECONDS,
  })
  return response
}
