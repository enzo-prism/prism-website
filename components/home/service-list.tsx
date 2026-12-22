'use client'

import { useState, type ReactNode } from 'react'

import { PhoneRail } from '@/components/prism/phone-rail'

type ServiceListProps = {
  className?: string
  rows: ReadonlyArray<{ id: string; node: ReactNode }>
  itemClassName?: string
}

/**
 * Remembers which service was last pointed at or focused, so its picture
 * stays on the desktop stage. Everything is in the server HTML; without
 * JavaScript the first picture simply stays up.
 */
export function ServiceList({ className, rows, itemClassName }: ServiceListProps) {
  const [active, setActive] = useState(rows[0]?.id)
  return (
    <PhoneRail as="ol" className={className}>
      {rows.map((row) => (
        <li
          key={row.id}
          data-active={row.id === active}
          onPointerEnter={() => setActive(row.id)}
          onFocus={() => setActive(row.id)}
          className={itemClassName}
        >
          {row.node}
        </li>
      ))}
    </PhoneRail>
  )
}
