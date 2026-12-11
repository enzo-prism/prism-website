"use client"

import { Printer } from "lucide-react"

/** Prints the proposal (or saves it as a PDF) for the leadership meeting. */
export function TarheelPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-white/[0.03] px-3.5 text-[13px] text-muted-foreground transition-colors hover:border-white/20 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:min-h-11 print:hidden"
    >
      <Printer aria-hidden="true" className="size-3.5" />
      <span>
        Print<span className="hidden sm:inline"> or save PDF</span>
      </span>
    </button>
  )
}
