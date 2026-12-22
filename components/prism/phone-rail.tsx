import type { ComponentPropsWithoutRef, ElementType } from 'react'

import { cn } from '@/lib/utils'

type PhoneRailProps = ComponentPropsWithoutRef<'div'> & {
  /** The list element itself. */
  as?: ElementType
  /** Classes for the element around the row and its progress line. */
  wrapperClassName?: string
}

/**
 * One swipeable row on phones, the caller's own grid from `md` up (DESIGN.md
 * "Mobile"). CSS only: `.phone-rail` in app/globals.css. Put it inside a
 * `prism-container`.
 */
export function PhoneRail({
  as: Component = 'div',
  className,
  wrapperClassName,
  children,
  ...props
}: PhoneRailProps) {
  return (
    <div className={cn('phone-rail-scope', wrapperClassName)}>
      <Component className={cn('phone-rail', className)} {...props}>
        {children}
      </Component>
      <span aria-hidden="true" className="phone-rail-progress" />
    </div>
  )
}

export default PhoneRail
