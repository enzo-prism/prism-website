"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react"

/*
 * Motion islands for the Tar Heel proposal. The server HTML is always the
 * finished frame: without JS, or with reduced motion, nothing is hidden and
 * nothing moves. With JS, <InView> marks its element data-inview="pending"
 * (below the fold) or "in" (visible), and the CSS module plays each scene off
 * that attribute. Transform and opacity only.
 */

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

type InViewProps = {
  children: ReactNode
  className?: string
  as?: ElementType
  style?: CSSProperties
  /** Fraction of the element that must be visible before the scene plays. */
  amount?: number
  id?: string
  "aria-labelledby"?: string
}

export function InView({
  children,
  className,
  as: Component = "div",
  style,
  amount = 0.25,
  ...rest
}: InViewProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [state, setState] = useState<"static" | "pending" | "in">("static")

  useEffect(() => {
    const node = ref.current
    if (!node || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return

    // Already on screen at hydration: keep the finished frame. Playing it
    // now would flash the content, hide it, then animate it back in.
    const rect = node.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) return

    setState("pending")
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("in")
          observer.disconnect()
        }
      },
      { threshold: Math.min(amount, 0.99), rootMargin: "0px 0px -6% 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [amount])

  return (
    <Component ref={ref} data-inview={state} className={className} style={style} {...rest}>
      {children}
    </Component>
  )
}

/**
 * Counts a figure up from zero when it scrolls into view. The server renders
 * the final text ("$1,000/mo"), so crawlers, print and reduced motion see it.
 */
export function CountUp({
  value,
  duration = 1400,
  className,
}: {
  value: string
  duration?: number
  className?: string
}) {
  const match = value.match(/^(\D*)([\d,]+)(.*)$/)
  const target = match ? Number(match[2].replace(/,/g, "")) : NaN
  const [text, setText] = useState(value)
  const ref = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || !match || Number.isNaN(target) || prefersReducedMotion()) return
    if (typeof IntersectionObserver === "undefined") return

    const [, prefix, digits, suffix] = match
    const grouped = digits.includes(",")
    const format = (n: number) =>
      `${prefix}${grouped ? n.toLocaleString("en-US") : String(n)}${suffix}`

    let frame = 0
    let started = false
    const run = () => {
      started = true
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        const eased = 1 - Math.pow(1 - t, 4)
        setText(format(Math.round(target * eased)))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!started && entries.some((entry) => entry.isIntersecting)) {
          setText(format(0))
          run()
          observer.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
    // value is static per instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration])

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="tabular-nums">
        {text}
      </span>
    </span>
  )
}
