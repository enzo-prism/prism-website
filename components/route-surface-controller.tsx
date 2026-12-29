'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect } from 'react'

import { routeSurfaceForPath } from '@/lib/route-surface'

export default function RouteSurfaceController() {
  const pathname = usePathname()

  useLayoutEffect(() => {
    // Only this page has its own surface. Marking <html> and <body> restyles
    // the whole document, so every other page is left alone.
    if (routeSurfaceForPath(pathname) !== 'chatgpt-ads') return

    document.documentElement.dataset.routeSurface = 'chatgpt-ads'
    document.body.dataset.routeSurface = 'chatgpt-ads'

    return () => {
      delete document.documentElement.dataset.routeSurface
      delete document.body.dataset.routeSurface
    }
  }, [pathname])

  return null
}
