import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

/** Small rounded icon tile shared by the offer routes. */
export function OfferIconTile({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-start text-foreground [&_svg]:!size-7',
        className,
      )}
    >
      {children}
    </span>
  )
}
