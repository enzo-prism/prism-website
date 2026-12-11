'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'

/** One control per moving region. CSS scopes pause to its nearest panel. */
export function LoopToggle({ label }: { label: string }) {
  const [paused, setPaused] = useState(false)
  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      data-loop-paused={paused}
      aria-label={`${paused ? 'Resume' : 'Pause'} ${label}`}
      onClick={() => setPaused(!paused)}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-card/90 text-muted-foreground transition-colors hover:border-white/30 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:hidden"
    >
      <Icon aria-hidden="true" className="size-4" fill="currentColor" />
    </button>
  )
}
