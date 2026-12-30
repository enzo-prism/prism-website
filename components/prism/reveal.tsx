'use client'

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react'

import { cn } from '@/lib/utils'

type RevealProps = {
  children: ReactNode
  className?: string
  /** Stagger delay in milliseconds. */
  delay?: number
  as?: ElementType
}

// Every Reveal instance uses the same observer options, so one shared
// IntersectionObserver can drive them all. (Pages render hundreds of
// Reveals; an observer per instance wastes memory and main-thread time
// without changing when anything is revealed.)
const REVEAL_OBSERVER_OPTIONS: IntersectionObserverInit = {
  // Start just before entry. A percentage here scales with viewport width
  // and can hide a full line on a short landscape screen.
  rootMargin: '0px 0px 48px 0px',
  threshold: 0,
}

let sharedObserver: IntersectionObserver | null = null
const sharedCallbacks = new WeakMap<Element, () => void>()

function observeReveal(node: Element, onIntersect: () => void) {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        sharedCallbacks.get(entry.target)?.()
        sharedCallbacks.delete(entry.target)
        sharedObserver?.unobserve(entry.target)
      }
    }, REVEAL_OBSERVER_OPTIONS)
  }

  sharedCallbacks.set(node, onIntersect)
  sharedObserver.observe(node)

  return () => {
    sharedCallbacks.delete(node)
    sharedObserver?.unobserve(node)
  }
}

/**
 * Scroll reveal for redesigned routes. Server HTML is the finished frame:
 * nothing is hidden until hydration, and only elements that start below the
 * fold are hidden and then revealed, so crawlers, no-JS and reduced-motion
 * visitors always see the content.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Component = 'div',
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || typeof IntersectionObserver === 'undefined') return
    if (node.getBoundingClientRect().top < window.innerHeight) return

    // Written to the element, not to state: a page holds hundreds of these and
    // a render for each one held up the first tap.
    node.dataset.reveal = 'hidden'
    return observeReveal(node, () => {
      node.dataset.reveal = 'shown'
    })
  }, [])

  return (
    <Component
      ref={ref}
      data-reveal="static"
      className={className}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Component>
  )
}

export default Reveal
