'use client'

import Link from '@/components/intent-link'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import Breadcrumbs from '@/components/breadcrumbs'
import { GlassArt } from '@/components/light/glass-art'
import { PrismIcon } from '@/components/light/icons'
import { LightSwitch } from '@/components/light/light-switch'
import { MobileActionBar } from '@/components/prism/mobile-action-bar'
import { PrismLogo } from '@/components/prism/prism-logo'
import WaitlistIntakeMonth from '@/components/waitlist/WaitlistIntakeMonth'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { findCaseStudyNavItem } from '@/lib/case-study-nav-data'
import {
  NAV_ITEMS,
  NAV_MENU_SERVICE_ITEMS,
  NAV_SERVICE_ITEMS,
} from '@/lib/constants'
import type { NavItem, NavServiceItem } from '@/lib/constants'
import {
  getWaitlistHref,
  WAITLIST_CTA,
  type WaitlistFocus,
} from '@/lib/waitlist'
import { routeSurfaceForPath } from '@/lib/route-surface'
import {
  PRISM_SERVICE_GROUNDS,
  PRISM_SERVICES,
} from '@/lib/services'
import { cn } from '@/lib/utils'
import { trackNavigation } from '@/utils/analytics'

type BreadcrumbItem = {
  name: string
  url: string
}

const PROJECT_CTA_LABEL = 'Tell us about your business'
const MOBILE_NAV_ID = 'mobile-site-nav'
const DESKTOP_NAV_BREAKPOINT = 1024

/** One shape for every header link, so Services matches its neighbours. */
const HEADER_LINK =
  'relative inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] bg-transparent px-3.5 text-[15px] font-medium transition-colors duration-(--dur-ui) hover:bg-white/[0.06] hover:text-foreground focus:bg-transparent focus-visible:bg-white/[0.06] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50'
const HEADER_LINK_ACTIVE =
  'bg-white/[0.06] text-foreground hover:bg-white/[0.09] focus:bg-white/[0.06]'
const MENU_LINK =
  'rounded-[var(--radius-control)] transition-colors duration-(--dur-ui) hover:bg-white/[0.06] focus:bg-transparent focus-visible:bg-white/[0.06] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50'

const SERVICE_WAITLIST_CONTEXT: ReadonlyArray<{
  path: string
  focus: WaitlistFocus
  label: string
}> = [
  { path: '/aeo', focus: 'aeo', label: 'AEO' },
  { path: '/website-design', focus: 'website', label: 'Website Design' },
  { path: '/content', focus: 'content', label: 'Content' },
  { path: '/ads', focus: 'ads', label: 'Ads' },
]

function getActiveServiceContext(pathname: string | null) {
  if (!pathname) return null
  return (
    SERVICE_WAITLIST_CONTEXT.find(
      (entry) =>
        pathname === entry.path || pathname.startsWith(`${entry.path}/`),
    ) ?? null
  )
}

function getCaseStudyBreadcrumbs(
  pathname: string | null,
): BreadcrumbItem[] | null {
  if (!pathname?.startsWith('/case-studies')) return null

  const baseTrail = [
    { name: 'home', url: '/' },
    { name: 'work', url: '/case-studies' },
  ]

  const parts = pathname.split('/').filter(Boolean)
  if (parts.length <= 1) return null

  const slug = parts[1]
  const label = findCaseStudyNavItem(slug)?.client ?? slug.replace(/-/g, ' ')
  return [...baseTrail, { name: label, url: pathname }]
}

function isNavItemActive(pathname: string | null, href: string) {
  if (!pathname) return false
  if (href === '/') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

function isServicesActive(pathname: string | null) {
  return NAV_SERVICE_ITEMS.some((item) => isNavItemActive(pathname, item.href))
}

function DesktopLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem
  pathname: string | null
  onNavigate: (label: string, href: string) => void
}) {
  const active = isNavItemActive(pathname, item.href)
  return (
    <NavigationMenuItem>
      {/* Classes go on NavigationMenuLink: it merges them over the stock ones. */}
      <NavigationMenuLink
        asChild
        active={active}
        className={cn(
          HEADER_LINK,
          active ? HEADER_LINK_ACTIVE : 'text-foreground/75',
        )}
      >
        <Link
          href={item.href}
          aria-current={active ? 'page' : undefined}
          onClick={() => onNavigate(item.label, item.href)}
        >
          {item.label}
        </Link>
      </NavigationMenuLink>
    </NavigationMenuItem>
  )
}

// Carry a single highlight between header entries. Read geometry only
// when crossing an item, never on every frame or every pointer move.
function followNav(list: HTMLElement, target: EventTarget) {
  if (!(target instanceof Element)) return
  const item = target.closest('li')
  if (!item || item.parentElement !== list) return
  const rect = item.getBoundingClientRect()
  list.style.setProperty('--nav-left', (rect.left - list.getBoundingClientRect().left) + 'px')
  list.style.setProperty('--nav-width', rect.width + 'px')
  list.dataset.follow = 'true'
}

function ServicesMenu({
  pathname,
  waitlistHref,
  onNavigate,
}: {
  pathname: string | null
  waitlistHref: string
  onNavigate: (label: string, href: string) => void
}) {
  const active = isServicesActive(pathname)
  const pressedWith = useRef<string | null>(null)
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger
        className={cn(
          HEADER_LINK,
          'pr-3 data-[state=open]:bg-white/[0.06] data-[state=open]:focus:bg-white/[0.06]',
          // Keeps the menu open while the pointer crosses the gap below the bar.
          "data-[state=open]:after:absolute data-[state=open]:after:inset-x-0 data-[state=open]:after:top-full data-[state=open]:after:h-6 data-[state=open]:after:content-['']",
          active ? HEADER_LINK_ACTIVE : 'text-foreground/75',
        )}
        data-active={active ? 'true' : undefined}
        onPointerDown={(event) => {
          pressedWith.current = event.pointerType
        }}
        onClick={(event) => {
          // Hover already opened it: a mouse click must not snap it shut. The
          // press says which pointer it was; Safari calls a tap's click "mouse".
          const pointer = pressedWith.current
          pressedWith.current = null
          if (pointer === 'mouse' && event.currentTarget.dataset.state === 'open')
            event.preventDefault()
        }}
      >
        Services
      </NavigationMenuTrigger>
      {/* pr-2 evens out the stock content padding (p-2 pr-2.5). */}
      <NavigationMenuContent className="max-h-[calc(100dvh-var(--prism-header-height)-env(safe-area-inset-bottom)-1.5rem)] overflow-y-auto overscroll-contain pr-2">
        <ul className="grid w-[min(92vw,640px)] grid-cols-2 gap-1 p-1">
          {NAV_MENU_SERVICE_ITEMS.map((item) => (
            <li key={item.href}>
              <NavigationMenuLink
                asChild
                active={isNavItemActive(pathname, item.href)}
                className={cn(
                  MENU_LINK,
                  'group/service relative isolate h-full min-h-44 flex-col items-start justify-end gap-0 overflow-hidden bg-white/[0.04] p-4',
                  isNavItemActive(pathname, item.href) && HEADER_LINK_ACTIVE,
                )}
              >
                <Link
                  href={item.href}
                  data-glass-host=""
                  aria-current={
                    isNavItemActive(pathname, item.href) ? 'page' : undefined
                  }
                  onClick={() => onNavigate(item.label, item.href)}
                >
                  <span className="nav-glass" aria-hidden="true">
                    <GlassArt id={item.icon} sizes="260px" turns />
                  </span>
                  <span className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                    {item.label}
                  </span>
                  <span className="mt-1 max-w-[17ch] text-pretty text-[15px] leading-snug text-foreground/75">
                    {item.description}
                  </span>
                </Link>
              </NavigationMenuLink>
            </li>
          ))}
        </ul>
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-border p-1 pt-2">
          <NavigationMenuLink
            asChild
            className={cn(
              MENU_LINK,
              'min-h-11 gap-2 px-4 text-[15px] font-medium text-foreground',
            )}
          >
            <Link
              href="/services"
              onClick={() => onNavigate('All services', '/services')}
            >
              All services
              <PrismIcon name="arrow" className="!size-[18px]" />
            </Link>
          </NavigationMenuLink>
          <NavigationMenuLink
            asChild
            className={cn(
              MENU_LINK,
              'min-h-11 gap-2.5 px-4 text-[15px] text-muted-foreground hover:text-foreground',
            )}
          >
            <Link
              href={waitlistHref}
              onClick={() => onNavigate('Services menu waitlist', waitlistHref)}
            >
              <span className="prism-live-dot" aria-hidden="true" />
              <span>
                Waitlist open for <WaitlistIntakeMonth />
              </span>
            </Link>
          </NavigationMenuLink>
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const headerRef = useRef<HTMLElement | null>(null)
  const mobilePanelRef = useRef<HTMLDivElement | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const restoreFocusAfterCloseRef = useRef(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const isHome = pathname === '/'
  // The waitlist routes are the destination; no header CTA back to them.
  const isWaitlistRoute = pathname?.startsWith('/waitlist') ?? false
  const activeService = getActiveServiceContext(pathname)
  const waitlistHref = activeService
    ? getWaitlistHref(activeService.focus)
    : WAITLIST_CTA.href
  const caseStudyBreadcrumbs = getCaseStudyBreadcrumbs(pathname)

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setIsScrolled(window.scrollY > 8)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!isMobileMenuOpen) return

    const { body, documentElement } = document
    const header = headerRef.current
    const menuButton = menuButtonRef.current
    const previouslyFocused = document.activeElement
    const previousBodyOverflow = body.style.overflow
    const previousHtmlOverflow = documentElement.style.overflow
    body.style.overflow = 'hidden'
    documentElement.style.overflow = 'hidden'
    documentElement.dataset.mobileNavOpen = 'true'

    const inertTargets = Array.from(
      document.querySelectorAll<HTMLElement>('main, footer'),
    ).filter((element) => !element.closest('header'))
    const mobilePanel = mobilePanelRef.current
    const bodyLevelTargets = Array.from(document.body.children).filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement &&
        element.tagName !== 'SCRIPT' &&
        element !== header &&
        element !== mobilePanel &&
        (!header || !element.contains(header)),
    )
    const allInertTargets = Array.from(
      new Set([...inertTargets, ...bodyLevelTargets]),
    )
    const priorInertState = new Map(
      allInertTargets.map((element) => [
        element,
        element.hasAttribute('inert'),
      ]),
    )
    allInertTargets.forEach((element) => {
      element.setAttribute('inert', '')
    })

    mobilePanelRef.current
      ?.querySelector<HTMLAnchorElement>('a[href]')
      ?.focus({ preventScroll: true })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false)
    }
    const handleResize = () => {
      if (window.innerWidth >= DESKTOP_NAV_BREAKPOINT)
        setIsMobileMenuOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
      body.style.overflow = previousBodyOverflow
      documentElement.style.overflow = previousHtmlOverflow
      delete documentElement.dataset.mobileNavOpen
      allInertTargets.forEach((element) => {
        if (!priorInertState.get(element)) element.removeAttribute('inert')
      })

      if (restoreFocusAfterCloseRef.current) {
        if (
          previouslyFocused instanceof HTMLElement &&
          previouslyFocused !== body &&
          previouslyFocused !== documentElement &&
          document.contains(previouslyFocused)
        ) {
          previouslyFocused.focus({ preventScroll: true })
        } else {
          menuButton?.focus({ preventScroll: true })
        }
      }
    }
  }, [isMobileMenuOpen])

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return

    // Writing a variable on the root restyles the whole page, so skip it when
    // the height is the one already in use (the default is in globals.css).
    const root = document.documentElement
    const updateHeaderHeight = () => {
      const height = `${header.getBoundingClientRect().height}px`
      const current = getComputedStyle(root)
        .getPropertyValue('--prism-header-height')
        .trim()
      if (current !== height) {
        root.style.setProperty('--prism-header-height', height)
      }
    }

    updateHeaderHeight()

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateHeaderHeight)
        : null

    resizeObserver?.observe(header)
    window.addEventListener('resize', updateHeaderHeight)

    return () => {
      window.removeEventListener('resize', updateHeaderHeight)
      resizeObserver?.disconnect()
    }
  }, [pathname])

  const handleNavigate = (label: string, href: string) => {
    trackNavigation(label, href)
    restoreFocusAfterCloseRef.current = false
    setIsMobileMenuOpen(false)
  }

  const solid = isScrolled || isMobileMenuOpen
  const room = PRISM_SERVICES.find((service) => service.href === pathname)
  const surface = routeSurfaceForPath(pathname)
  const isChatGptAds = surface === 'chatgpt-ads'

  const mobilePanel = isMobileMenuOpen ? (
    <div
      ref={mobilePanelRef}
      id={MOBILE_NAV_ID}
      className="fixed inset-x-0 bottom-0 top-[var(--prism-header-height)] z-[60] overflow-y-auto overscroll-contain bg-background [-webkit-overflow-scrolling:touch] motion-safe:animate-[nav-panel-in_var(--dur-sheet)_var(--ease-drawer)_both] lg:hidden"
    >
      <nav
        aria-label="Mobile"
        className="prism-container relative flex min-h-full flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4"
      >
        <ul className="flex flex-col">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(pathname, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavigate(item.label, item.href)}
                  className={cn(
                    'flex h-full min-h-14 items-center justify-between gap-3 py-2 text-[2rem] font-semibold leading-none tracking-[-0.045em] [font-stretch:var(--display-width)] transition-colors [@media(max-height:700px)]:min-h-12 [@media(max-height:500px)]:min-h-11 [@media(max-height:500px)]:text-xl',
                    active
                      ? 'text-foreground'
                      : 'text-foreground/80 hover:text-foreground',
                  )}
                >
                  {item.label}
                  <PrismIcon name="arrow" className="size-6 text-subtle-foreground" />
                </Link>
              </li>
            )
          })}
        </ul>

        <p className="mt-8 text-eyebrow text-subtle [@media(max-height:700px)]:mt-5">Services</p>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {NAV_MENU_SERVICE_ITEMS.map((item) => {
            const active = isNavItemActive(pathname, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavigate(item.label, item.href)}
                  className={cn(
                    'relative isolate flex h-full min-h-16 items-center overflow-hidden rounded-[var(--radius-control)] py-2.5 pl-3.5 pr-12 text-[15px] font-medium leading-tight text-foreground transition-[background-color,border-color,scale] duration-(--dur-press) ease-(--ease-out) active:scale-[0.97]',
                    active
                      ? 'bg-white/[0.12]'
                      : 'bg-card shadow-[var(--edge-light),var(--shadow-rest)]',
                  )}
                >
                  <span className="nav-glass nav-glass-small" aria-hidden="true">
                    <GlassArt id={item.icon} sizes="140px" />
                  </span>
                  {item.label}
                </Link>
              </li>
            )
          })}
          {/* The four services fill a 2x2 grid; "All services" spans the row
              beneath them. */}
          <li className="col-span-2">
            <Link
              href="/services"
              onClick={() => handleNavigate('All services', '/services')}
              className="group/all flex min-h-12 items-center justify-between gap-2.5 rounded-[var(--radius-control)] px-3.5 py-2.5 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
            >
              All services
              <PrismIcon name="arrow" className="size-5" />
            </Link>
          </li>
        </ul>

        <div className="mt-auto pt-10 [@media(max-height:700px)]:pt-5">
          <div>
            <p className="flex items-center gap-2.5 text-[15px] text-muted-foreground">
              <span className="prism-live-dot" aria-hidden="true" />
              <span>
                {activeService ? (
                  <>
                    Interested in {activeService.label}? Waitlist open for{' '}
                    <WaitlistIntakeMonth />.
                  </>
                ) : (
                  <>
                    Fully booked. Waitlist open for <WaitlistIntakeMonth />.
                  </>
                )}
              </span>
            </p>
            <Link
              href={waitlistHref}
              onClick={() => handleNavigate(PROJECT_CTA_LABEL, waitlistHref)}
              className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-primary text-base font-medium text-primary-foreground"
            >
              {PROJECT_CTA_LABEL}
              <PrismIcon name="arrow" className="size-5" />
            </Link>
          </div>
        </div>
      </nav>
    </div>
  ) : null

  return (
    <>
      {/* Safari colors the iPhone status bar from these (app/globals.css). */}
      <span
        key={`day-${surface}`}
        aria-hidden="true"
        className="status-strip status-strip-day"
        style={isChatGptAds ? { backgroundColor: '#f7f6f2' } : undefined}
      />
      <span
        key={`night-${surface}`}
        aria-hidden="true"
        className="status-strip status-strip-night dark"
        style={isChatGptAds ? { backgroundColor: '#0d0d0c' } : undefined}
      />
      {room && !solid ? (
        <span
          aria-hidden="true"
          className="status-strip"
          style={{ backgroundColor: PRISM_SERVICE_GROUNDS[room.id] }}
        />
      ) : null}
      <header
        ref={headerRef}
        data-site-header=""
        data-solid={solid ? 'true' : 'false'}
        data-over-room={room ? '' : undefined}
        // No overflow clip on the header: Safari applies `overflow-x: clip`
        // to both axes once the Services panel is composited, slicing the
        // open panel off just below the bar. The body already clips
        // horizontal overflow, and the breadcrumb row scrolls on its own.
        className={cn(
          'z-50 w-full border-b text-foreground transition-[background-color,border-color,backdrop-filter] duration-300',
          isHome || isMobileMenuOpen ? 'fixed inset-x-0 top-0' : 'sticky top-0',
          isMobileMenuOpen
            ? // Opaque, so bar and panel read as one sheet.
              'border-transparent bg-background'
            : isScrolled
              ? 'nav-blur border-white/[0.07] bg-[color-mix(in_oklab,var(--background)_var(--header-fill),transparent)] backdrop-blur-xl'
              : 'border-transparent bg-transparent',
        )}
      >
        <div data-navbar-chrome className="pt-[env(safe-area-inset-top,0px)]">
          <div className="prism-container flex h-16 min-w-0 flex-nowrap items-center justify-between gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)]">
            <Link
              href="/"
              aria-label="Prism home"
              onClick={() => handleNavigate('Logo', '/')}
              className="group/logo -mx-1.5 inline-flex h-11 shrink-0 items-center justify-self-start rounded-xl px-1.5 focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <PrismLogo />
            </Link>

            <NavigationMenu
              aria-label="Main"
              className="hidden lg:flex"
              delayDuration={80}
            >
              <NavigationMenuList
                className="prism-nav gap-0.5"
                onPointerOver={(event) => followNav(event.currentTarget, event.target)}
                onFocus={(event) => followNav(event.currentTarget, event.target)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    delete event.currentTarget.dataset.follow
                  }
                }}
                onPointerLeave={(event) => {
                  delete event.currentTarget.dataset.follow
                }}
              >
                <DesktopLink
                  item={NAV_ITEMS[0]}
                  pathname={pathname}
                  onNavigate={handleNavigate}
                />
                <ServicesMenu
                  pathname={pathname}
                  waitlistHref={waitlistHref}
                  onNavigate={handleNavigate}
                />
                {NAV_ITEMS.slice(1).map((item) => (
                  <DesktopLink
                    key={item.href}
                    item={item}
                    pathname={pathname}
                    onNavigate={handleNavigate}
                  />
                ))}
              </NavigationMenuList>
            </NavigationMenu>

            <div className="flex shrink-0 items-center gap-1 justify-self-end md:gap-2">
              <LightSwitch />
              {isWaitlistRoute ? (
                <span
                  data-testid="navbar-status"
                  className="hidden h-11 items-center gap-2 whitespace-nowrap px-2 text-[15px] text-muted-foreground sm:inline-flex lg:pr-0"
                >
                  <span className="prism-live-dot" aria-hidden="true" />
                  <span>
                    <WaitlistIntakeMonth /> intake
                  </span>
                </span>
              ) : (
                <Link
                  href={waitlistHref}
                  onClick={() =>
                    handleNavigate('Header waitlist', waitlistHref)
                  }
                  data-testid="navbar-cta"
                  // Phones get the bottom action bar instead: the header stays
                  // logo + menu so one idea fits each screen.
                  className={cn(
                    'caustic group/cta hidden h-11 items-center gap-2.5 whitespace-nowrap rounded-[var(--radius-control)] bg-primary px-4 text-[15px] font-medium text-primary-foreground transition-[scale] duration-(--dur-ui) ease-(--ease-out) focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97] lg:inline-flex',
                    // The open menu carries the same button.
                    !isMobileMenuOpen && 'md:inline-flex',
                  )}
                >
                  <span className="prism-live-dot" aria-hidden="true" />
                  <span>{PROJECT_CTA_LABEL}</span>
                </Link>
              )}
              <button
                ref={menuButtonRef}
                type="button"
                aria-controls={MOBILE_NAV_ID}
                aria-expanded={isMobileMenuOpen}
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => {
                  restoreFocusAfterCloseRef.current = true
                  setIsMobileMenuOpen((open) => !open)
                }}
                className="-mr-3 inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] text-foreground transition-[background-color,scale] duration-(--dur-ui) ease-(--ease-out) hover:bg-white/[0.08] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.94] lg:hidden"
              >
                <span aria-hidden="true" className="relative block h-3 w-5 forced-color-adjust-none text-foreground forced-colors:text-[ButtonText]">
                  <span
                    className={cn(
                      'absolute left-0 h-[1.75px] w-5 rounded-full bg-current motion-safe:transition-transform duration-200',
                      isMobileMenuOpen ? 'top-[5px] rotate-45' : 'top-0.5',
                    )}
                  />
                  <span
                    className={cn(
                      'absolute left-0 h-[1.75px] w-5 rounded-full bg-current motion-safe:transition-transform duration-200',
                      isMobileMenuOpen ? 'top-[5px] -rotate-45' : 'top-[8.5px]',
                    )}
                  />
                </span>
              </button>
            </div>
          </div>

          {caseStudyBreadcrumbs ? (
            <div className="hidden border-t border-white/[0.06] md:block">
              <div className="prism-container">
                {/* Visual trail only: each case study page emits its own
                    BreadcrumbList via CaseStudySchema. */}
                <Breadcrumbs
                  items={caseStudyBreadcrumbs}
                  className="mb-0 py-2 text-muted-foreground"
                  includeSchema={false}
                />
              </div>
            </div>
          ) : null}
        </div>
      </header>
      {caseStudyBreadcrumbs ? (
        // Phones: the trail scrolls away with the page instead of sitting
        // under the sticky bar, so the case study keeps its whole screen.
        <div className="border-b border-white/[0.06] md:hidden">
          <div className="prism-container">
            <Breadcrumbs
              items={caseStudyBreadcrumbs}
              className="mb-0 py-2 text-muted-foreground"
              includeSchema={false}
            />
          </div>
        </div>
      ) : null}
      {mobilePanel && typeof document !== 'undefined'
        ? createPortal(mobilePanel, document.body)
        : null}
      <MobileActionBar
        href={waitlistHref}
        label={PROJECT_CTA_LABEL}
        disabled={isWaitlistRoute}
        suppressed={isMobileMenuOpen}
        onNavigate={() => handleNavigate('Mobile action bar', waitlistHref)}
      />
    </>
  )
}
