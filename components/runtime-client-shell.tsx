'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

import { afterPageLoad } from '@/lib/after-page-load'
import { scheduleHotjar } from '@/lib/hotjar'
import AnalyticsProvider from '@/components/analytics-provider'
import RouteSurfaceController from '@/components/route-surface-controller'
import VercelAnalytics from '@/components/vercel-analytics'

const RuntimeDeferredFeatures = dynamic(
  () => import('@/components/runtime-deferred-features'),
  { ssr: false },
)

export default function RuntimeClientShell() {
  const [shouldLoadDeferredFeatures, setShouldLoadDeferredFeatures] =
    useState(false)

  useEffect(scheduleHotjar, [])

  useEffect(() => afterPageLoad(() => setShouldLoadDeferredFeatures(true)), [])

  return (
    <>
      <RouteSurfaceController />
      <AnalyticsProvider />
      {/* Vercel Analytics loads with the first-party analytics layer instead of
        waiting for idle. Its pageview beacon is tiny and non-blocking, and the
        idle deferral was undercounting fast-bounce traffic on the link-in-bio
        landing pages (/ig, /tiktok, /youtube), whose mobile in-app-browser
        visitors often leave before requestIdleCallback ever fires. */}
      <VercelAnalytics />
      {shouldLoadDeferredFeatures ? <RuntimeDeferredFeatures /> : null}
    </>
  )
}
