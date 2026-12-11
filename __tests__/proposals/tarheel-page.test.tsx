jest.mock("server-only", () => ({}))

const cookieStore = { value: undefined as string | undefined }
jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: () =>
      cookieStore.value === undefined
        ? undefined
        : { name: "th_proposal", value: cookieStore.value },
  }),
}))

import { renderToStaticMarkup } from "react-dom/server"

import TarheelProposalPage, {
  metadata,
} from "@/app/proposals/tarheel/page"
import { createSessionValue } from "@/lib/proposals/tarheel-gate"

const PHRASE = "No renting your website"

async function render(error?: string) {
  const element = await TarheelProposalPage({
    searchParams: Promise.resolve(error ? { error } : {}),
  })
  return renderToStaticMarkup(element)
}

beforeEach(() => {
  process.env.TARHEEL_PROPOSAL_PASSWORD = "correct-horse"
  process.env.TARHEEL_SESSION_SECRET = "s".repeat(40)
  cookieStore.value = undefined
})

describe("/proposals/tarheel page", () => {
  it("renders only the gate form without a cookie", async () => {
    const html = await render()
    expect(html).toContain('name="password"')
    expect(html).not.toContain(PHRASE)
  })

  it("renders only the gate form with a forged cookie", async () => {
    cookieStore.value = "9999999999." + "a".repeat(64)
    const html = await render()
    expect(html).toContain('name="password"')
    expect(html).not.toContain(PHRASE)
  })

  it("shows the error message for a wrong password", async () => {
    expect(await render("wrong")).toContain("did not work")
  })

  it("renders the proposal with a valid signed cookie", async () => {
    cookieStore.value = createSessionValue() as string
    const html = await render()
    expect(html).toContain(PHRASE)
    expect(html).not.toContain('name="password"')
  })

  it("stays on the gate when the session secret is unset, even with an old cookie", async () => {
    cookieStore.value = createSessionValue() as string
    delete process.env.TARHEEL_SESSION_SECRET
    const html = await render()
    expect(html).not.toContain(PHRASE)
  })

  it("is noindex and has no self-canonical", () => {
    expect(metadata.robots).toMatchObject({
      index: false,
      follow: false,
      noarchive: true,
    })
    expect(metadata.alternates?.canonical ?? null).toBeNull()
  })
})
