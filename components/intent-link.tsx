'use client'

import Link from 'next/link'
import { forwardRef, useState, type ComponentPropsWithoutRef } from 'react'

// A screen can contain dozens of destinations. Let Next warm a route when
// someone points, tabs or touches it. Keep the primary waitlist path eager.
const IntentLink = forwardRef<
  HTMLAnchorElement,
  ComponentPropsWithoutRef<typeof Link>
>(function IntentLink(
  { href, onMouseEnter, onFocus, onTouchStart, prefetch, ...props },
  ref,
) {
  const [intent, setIntent] = useState(false)
  const primary = typeof href === 'string' && href.startsWith('/waitlist')
  return (
    <Link
      {...props}
      ref={ref}
      href={href}
      prefetch={prefetch ?? (primary || intent ? null : false)}
      onMouseEnter={(event) => {
        setIntent(true)
        onMouseEnter?.(event)
      }}
      onFocus={(event) => {
        setIntent(true)
        onFocus?.(event)
      }}
      onTouchStart={(event) => {
        setIntent(true)
        onTouchStart?.(event)
      }}
    />
  )
})
export default IntentLink
