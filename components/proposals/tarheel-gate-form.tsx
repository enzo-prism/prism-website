import { ArrowRight, Lock } from "lucide-react"

import { PrismLogo } from "@/components/prism/prism-logo"
import { Button } from "@/components/ui/button"
import { TARHEEL_UNLOCK_PATH } from "@/lib/proposals/tarheel-gate"

type GateError = "wrong" | "locked" | undefined

const ERROR_COPY: Record<"wrong" | "locked", string> = {
  wrong: "That password did not work. Please try again.",
  locked: "Too many attempts. Please wait a few minutes and try again.",
}

/**
 * Plain HTML form that posts to the server route. No client JS, and no
 * proposal content or client name: anyone can load this screen.
 */
export function TarheelGateForm({ error }: { error: GateError }) {
  return (
    <main className="dark relative isolate flex min-h-svh bg-background flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] opacity-60"
        style={{ background: "radial-gradient(50% 55% at 50% 0%, oklch(0.4 0.09 255 / 70%) 0%, transparent 75%)" }}
      />

      <div className="prism-container flex h-16 items-center">
        <PrismLogo />
      </div>

      <div className="prism-container flex flex-1 items-center justify-center pb-24">
        <div className="prism-rise w-full max-w-sm rounded-3xl border border-border bg-card/80 p-7 shadow-[0_40px_120px_-40px_var(--shade)] backdrop-blur-xl sm:p-8">
          <span className="grid size-11 place-items-center rounded-2xl border border-border bg-background">
            <Lock aria-hidden="true" className="size-4.5 text-muted-foreground" />
          </span>
          <p className="mt-6 text-eyebrow text-subtle">Private proposal</p>
          <h1 className="mt-3 text-heading">Enter the password to continue.</h1>
          <form method="post" action={TARHEEL_UNLOCK_PATH} className="mt-7 flex flex-col gap-3">
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Password"
              autoComplete="current-password"
              required
              autoFocus
              maxLength={200}
              aria-describedby={error ? "gate-error" : undefined}
              aria-invalid={error ? true : undefined}
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-base text-foreground outline-none placeholder:text-subtle focus-visible:border-white/25 focus-visible:ring-[3px] focus-visible:ring-ring/40 aria-invalid:border-destructive/60"
            />
            {error ? (
              <p id="gate-error" role="alert" className="text-sm text-destructive">
                {ERROR_COPY[error]}
              </p>
            ) : null}
            <Button type="submit" size="lg" className="mt-1 w-full rounded-xl">
              Continue
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </main>
  )
}
