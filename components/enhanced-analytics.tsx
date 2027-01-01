'use client'

import { Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { trackCTAClick, trackEvent, trackPageView } from '@/utils/analytics'

interface EnhancedAnalyticsProps {
  title: string
}

function getCurrentPageTitle(fallbackTitle: string, pathname: string) {
  if (typeof document === 'undefined') return fallbackTitle || pathname
  return document.title || fallbackTitle || pathname
}

function getCurrentPageLocation() {
  if (typeof window === 'undefined') return undefined
  return window.location.href
}

// Only query tracking needs to wait for the router's search params on
// static pages. Suspending the page view too lets form impressions win.
function QueryAnalytics({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams()
  const last = useRef<{ path: string; query: string } | null>(null)

  useEffect(() => {
    const query = searchParams.toString()
    const previous = last.current
    last.current = { path: pathname, query }
    if (previous?.path !== pathname || previous.query === query) return

    trackEvent('search_params_change', {
      page_path: pathname,
      utm_source: searchParams.get('utm_source') ?? undefined,
      utm_medium: searchParams.get('utm_medium') ?? undefined,
      utm_campaign: searchParams.get('utm_campaign') ?? undefined,
      utm_content: searchParams.get('utm_content') ?? undefined,
      utm_term: searchParams.get('utm_term') ?? undefined,
    })
  }, [pathname, searchParams])
  return null
}

export default function EnhancedAnalytics({ title }: EnhancedAnalyticsProps) {
  const pathname = usePathname()
  const lastVisit = useRef<{ path: string; url: string } | null>(null)
  const titleRef = useRef(title)

  // Publish the committed route before passive effects in the page report
  // impressions. A timer can lose a fast visit or put form views first.
  useLayoutEffect(() => {
    titleRef.current = title
    const previous = lastVisit.current
    if (previous?.path === pathname) return

    const url = window.location.href
    lastVisit.current = { path: pathname, url }
    const currentTitle = getCurrentPageTitle(title, pathname)
    trackPageView(pathname, currentTitle, {
      previousPath: previous?.path ?? null,
      previousUrl: previous?.url ?? null,
    })

    if (previous) {
      trackEvent('navigation', {
        from_path: previous.path,
        to_path: pathname,
        navigation_type: 'client_side',
        page_location: url,
        page_path: pathname,
        page_title: currentTitle,
      })
    }
  }, [pathname, title])

  // Track page engagement metrics
  useEffect(() => {
    if (typeof window === 'undefined') return

    let visibleSince: number | null = document.visibilityState === 'hidden' ? null : Date.now()
    let visibleTimeMs = 0
    const pageLocation = getCurrentPageLocation()
    const pageTitle = getCurrentPageTitle(titleRef.current, pathname)
    let scrollDepth = 0
    let engaged = false
    let reported = false

    const trackEngagement = () => {
      engaged = true
    }

    const handleTrackedClick = (event: MouseEvent) => {
      engaged = true

      const target = event.target as HTMLElement | null
      if (!target) return

      const tracked = target.closest<HTMLElement>('[data-cta-text]')
      if (!tracked) return

      const ctaText = tracked.getAttribute('data-cta-text')?.trim()
      if (!ctaText) return

      const ctaLocation =
        tracked.getAttribute('data-cta-location')?.trim() ||
        pageTitle ||
        pathname
      trackCTAClick(ctaText, ctaLocation)
    }

    // Coalesce scroll events to one geometry sample per animation frame:
    // scrollHeight reads can force layout, and max scroll depth does not
    // need per-event resolution. The sampled values are the same.
    let scrollFrame = 0

    const sampleScroll = () => {
      scrollFrame = 0
      const scrollPosition = window.scrollY + window.innerHeight
      const documentHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)
      if (documentHeight <= 0) return
      const currentScrollDepth = Math.max(0, Math.min(100, Math.floor(
        (scrollPosition / documentHeight) * 100,
      )))

      if (currentScrollDepth > scrollDepth) {
        scrollDepth = currentScrollDepth
      }

      if (scrollDepth >= 25) {
        engaged = true
      }
    }

    const trackScroll = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(sampleScroll)
    }

    const reportEngagement = () => {
      if (reported || !engaged) return

      const timeOnPage = Math.floor(visibleTimeMs / 1000)
      if (timeOnPage < 10 && scrollDepth < 25) return

      reported = true

      trackEvent('page_engagement', {
        page_location: pageLocation,
        page_path: pathname,
        page_title: pageTitle,
        time_on_page_seconds: timeOnPage,
        max_scroll_depth_percent: scrollDepth,
      })
    }

    // Flush once per route visit at the first qualifying exit. A short hidden
    // interval can resume until it qualifies; after reporting, later exits do not
    // duplicate the event. This is visible time at that exit, not GA's native
    // full-session engagement duration.
    const pauseAndReport = () => {
      // Flush any pending scroll sample so the reported max depth includes
      // the final scroll position, exactly as the per-event handler did.
      if (scrollFrame) {
        window.cancelAnimationFrame(scrollFrame)
        sampleScroll()
      }
      if (visibleSince !== null) {
        visibleTimeMs += Math.max(0, Date.now() - visibleSince)
        visibleSince = null
      }
      reportEngagement()
    }
    const resume = () => {
      if (document.visibilityState !== 'hidden' && visibleSince === null) {
        visibleSince = Date.now()
      }
    }
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') pauseAndReport()
      else resume()
    }

    // Add event listeners
    window.addEventListener('scroll', trackScroll, { passive: true })
    window.addEventListener('click', handleTrackedClick)
    window.addEventListener('keydown', trackEngagement)
    window.addEventListener('touchstart', trackEngagement)

    // Report engagement when user leaves page
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', pauseAndReport)
    window.addEventListener('pageshow', resume)

    return () => {
      pauseAndReport()
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
      window.removeEventListener('scroll', trackScroll)
      window.removeEventListener('click', handleTrackedClick)
      window.removeEventListener('keydown', trackEngagement)
      window.removeEventListener('touchstart', trackEngagement)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', pauseAndReport)
      window.removeEventListener('pageshow', resume)
    }
  }, [pathname])

  return (
    <Suspense fallback={null}>
      <QueryAnalytics pathname={pathname} />
    </Suspense>
  )
}
