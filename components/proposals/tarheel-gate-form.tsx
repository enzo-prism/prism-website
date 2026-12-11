import { Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Eyebrow } from "@/components/prism/section"
import { TARHEEL_UNLOCK_PATH } from "@/lib/proposals/tarheel-gate"

type GateError = "wrong" | "locked" | undefined

const ERROR_COPY: Record<"wrong" | "locked", string> = {
  wrong: "That password did not work. Please try again.",
  locked: "Too many attempts. Please wait a few minutes and try again.",
}

/** Plain HTML form that posts to the server route. No client JS, no content. */
export function TarheelGateForm({ error }: { error: GateError }) {
  return (
    <main className="flex min-h-svh items-center">
      <div className="prism-container w-full max-w-md py-20">
        <Eyebrow>Private proposal</Eyebrow>
        <h1 className="mt-6 flex items-center gap-3 text-heading">
          <Lock aria-hidden="true" className="size-5 text-muted-foreground" />
          Enter the password to continue.
        </h1>
        <form
          method="post"
          action={TARHEEL_UNLOCK_PATH}
          className="mt-8 flex flex-col gap-3"
        >
          <label htmlFor="password" className="text-sm text-muted-foreground">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            maxLength={200}
            aria-describedby={error ? "gate-error" : undefined}
            aria-invalid={error ? true : undefined}
            className="h-12 w-full rounded-xl border border-border bg-card px-4 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {error ? (
            <p id="gate-error" role="alert" className="text-sm text-muted-foreground">
              {ERROR_COPY[error]}
            </p>
          ) : null}
          <Button type="submit" size="lg" className="mt-2 w-full">
            Continue
          </Button>
        </form>
      </div>
    </main>
  )
}
