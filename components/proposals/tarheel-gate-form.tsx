import { ArrowRight, Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PrismLogo } from "@/components/prism/prism-logo"
import { TARHEEL_UNLOCK_PATH } from "@/lib/proposals/tarheel-gate"

type GateError = "wrong" | "locked" | undefined

const ERROR_COPY: Record<"wrong" | "locked", string> = {
  wrong: "That password did not work. Please try again.",
  locked: "Too many attempts. Please wait a few minutes and try again.",
}

/**
 * Plain HTML form that posts to the server route. No client JS, no proposal
 * content. Calm gate: logo above one centered panel with a soft blue glow.
 */
export function TarheelGateForm({ error }: { error: GateError }) {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-5 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-140px] h-[360px] w-[760px] max-w-[140vw] -translate-x-1/2 rounded-full bg-spectrum-blue/12 blur-[120px]"
      />
      <div className="relative flex w-full max-w-[440px] flex-col items-center gap-10 sm:gap-12">
        <PrismLogo />
        <div className="w-full rounded-3xl border border-border bg-card px-6 py-10 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)] sm:p-10">
          <div className="grid size-12 place-items-center rounded-[12px] border border-border bg-spectrum-blue/12">
            <Lock aria-hidden="true" strokeWidth={1.5} className="size-6 text-spectrum-blue" />
          </div>
          <p className="mt-6 text-eyebrow text-subtle">Private proposal</p>
          <h1 className="mt-3 text-balance text-[1.55rem] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[2.35rem]">
            Enter the password to continue.
          </h1>
          <form
            method="post"
            action={TARHEEL_UNLOCK_PATH}
            className="mt-6 flex flex-col"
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
              maxLength={200}
              aria-describedby={error ? "gate-error" : undefined}
              aria-invalid={error ? true : undefined}
              className={`mt-2 h-12 w-full rounded-[12px] border bg-popover px-4 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                error ? "border-destructive" : "border-input"
              }`}
            />
            {error ? (
              <p id="gate-error" role="alert" className="mt-2 text-sm text-destructive">
                {ERROR_COPY[error]}
              </p>
            ) : null}
            <Button type="submit" size="xl" className="mt-6 w-full !text-base">
              Continue
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </main>
  )
}
