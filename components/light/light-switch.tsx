'use client'

import { PrismIcon } from '@/components/light/icons'
import { toggleLights, useLights } from '@/components/light/use-lights'
import { cn } from '@/lib/utils'

type LightSwitchProps = {
  className?: string
  /** Show the words beside the icon (footer, phone menu). */
  labelled?: boolean
}

/** Turns the lights off across the whole site, and back on. */
export function LightSwitch({ className, labelled = false }: LightSwitchProps) {
  const lights = useLights()
  const on = lights === 'on'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Lights"
      title={on ? 'Lights off' : 'Lights on'}
      onClick={(event) =>
        toggleLights(event.currentTarget.getBoundingClientRect())
      }
      className={cn(
        'group/lights inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 rounded-[var(--radius-control)] text-[15px] font-medium text-foreground transition-colors duration-(--dur-ui) hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-ring',
        labelled && 'px-3.5',
        className,
      )}
    >
      <span className="relative block size-[22px]" aria-hidden="true">
        {(['sun', 'moon'] as const).map((name) => {
          const shown = (name === 'sun') === on
          return (
            <PrismIcon
              key={name}
              name={name}
              className={cn(
                'absolute inset-0 size-[22px] transition-[opacity,transform] duration-(--dur-sheet) ease-(--ease-out)',
                shown ? 'opacity-100' : 'rotate-45 scale-50 opacity-0',
              )}
            />
          )
        })}
      </span>
      {labelled ? <span>Lights</span> : null}
    </button>
  )
}
