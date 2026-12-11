"use client"

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { CalendarCheck, MapPin, Navigation, Phone } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  TARHEEL_BRAND as brand,
  TARHEEL_OFFICES as offices,
  TARHEEL_PHONE,
} from "@/lib/proposals/tarheel-public"

import styles from "./tarheel-proposal.module.css"

const AUTOPLAY_MS = 3200

/**
 * Concept preview of the homepage location picker, in Tar Heel's own navy
 * and steel blue. Real office addresses; doctors and hours are placeholders
 * until kickoff. Imports public data only, never proposal copy.
 *
 * It tours the offices on its own (a progress fill runs inside the active
 * chip) until the visitor touches it, and only while it is on screen. On
 * phones the chips are one swipeable row that keeps the active chip in view.
 */
export function TarheelLocationPicker() {
  const [active, setActive] = useState(0)
  const [stopped, setStopped] = useState(false)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLDivElement | null>(null)
  const row = useRef<HTMLDivElement | null>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const office = offices[active]

  useEffect(() => {
    const node = root.current
    if (!node || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.35 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    // Tour only with motion allowed; it stops for good on the first interaction.
    if (stopped || !visible) return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        setActive((current) => (current + 1) % offices.length)
      }
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [stopped, visible, active])

  // Keep the active chip in view inside the row (never scrolls the page).
  useEffect(() => {
    const container = row.current
    const chip = tabs.current[active]
    if (!container || !chip || container.scrollWidth <= container.clientWidth) return
    const left = chip.offsetLeft - container.clientWidth / 2 + chip.offsetWidth / 2
    container.scrollTo({ left: Math.max(0, left), behavior: "smooth" })
  }, [active])

  const stopTour = useCallback(() => setStopped(true), [])

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = offices.length - 1
    let next: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index === 0 ? last : index - 1
    if (event.key === "Home") next = 0
    if (event.key === "End") next = last
    if (next === null) return
    event.preventDefault()
    stopTour()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <div
      ref={root}
      className="text-[13px]"
      style={{ color: brand.ink }}
      onPointerDown={stopTour}
      onFocusCapture={stopTour}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold tracking-tight" style={{ color: brand.navy }}>
          Find your office
        </p>
        <p className="font-mono text-[10px] tracking-[0.12em] uppercase opacity-60">
          {active + 1} / {offices.length}
        </p>
      </div>
      <div
        ref={row}
        role="tablist"
        aria-label="Tar Heel offices"
        className={cn(
          "-mx-5 mt-3 flex snap-x gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden",
          styles.chipRow,
        )}
      >
        {offices.map((item, index) => {
          const selected = index === active
          return (
            <button
              key={item.city}
              ref={(node) => {
                tabs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                stopTour()
                setActive(index)
              }}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "relative min-h-9 shrink-0 snap-center overflow-hidden rounded-full border px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-11 pointer-coarse:px-4",
                selected
                  ? "border-transparent text-white"
                  : "border-[#0E3664]/15 bg-[#fff] hover:border-[#0E3664]/40",
              )}
              style={selected ? { backgroundColor: brand.navy, outlineColor: brand.steel } : { outlineColor: brand.steel }}
            >
              {selected && !stopped && visible ? (
                <span
                  key={`fill-${active}`}
                  aria-hidden="true"
                  className={styles.chipFill}
                  style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                />
              ) : null}
              <span className="relative">{item.city}</span>
            </button>
          )
        })}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        aria-live={stopped ? "polite" : "off"}
        className="mt-4 overflow-hidden rounded-xl border border-[#0E3664]/10 bg-[#F5F8FB]"
      >
        <div key={active} className={cn("grid gap-4 p-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]", styles.panelSwap)}>
          <div>
            <p className="text-[16px] font-semibold tracking-tight" style={{ color: brand.navy }}>
              {office.city} office
            </p>
            <p className="mt-2 flex gap-2 leading-snug">
              <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" style={{ color: brand.steel }} />
              <span>
                {office.street}
                {office.suite ? `, ${office.suite}` : null}
                <br />
                {office.cityLine}
              </span>
            </p>
            <p className="mt-1.5 flex items-center gap-2">
              <Phone aria-hidden="true" className="size-3.5 shrink-0" style={{ color: brand.steel }} />
              {TARHEEL_PHONE}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 whitespace-nowrap" aria-hidden="true">
              <span
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium text-white"
                style={{ backgroundColor: brand.steel }}
              >
                <CalendarCheck className="size-3.5" />
                Book in {office.city}
              </span>
              <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#0E3664]/15 bg-[#fff] px-3 text-[12px] font-medium">
                <Navigation className="size-3.5" />
                Directions
              </span>
            </div>
          </div>
          <div aria-hidden="true" className="flex flex-col gap-3">
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#164063]/60 uppercase">
                Doctors here
              </p>
              <div className="mt-2 flex -space-x-2">
                {[brand.navy, brand.steel, "#AFC6D3"].map((color, n) => (
                  <span
                    key={color}
                    className={cn("size-8 rounded-full border-2 border-[#F5F8FB]", styles.popIn)}
                    style={{ backgroundColor: color, animationDelay: `${120 + n * 70}ms` }}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#164063]/60 uppercase">
                Open days
              </p>
              <div className="mt-2 grid grid-cols-7 gap-1">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, n) => (
                  <span
                    key={`${day}-${n}`}
                    className={cn(
                      "grid h-6 place-items-center rounded-md bg-[#E3EBF2] text-[10px] font-semibold text-[#164063]/55",
                      styles.popIn,
                    )}
                    style={{ animationDelay: `${200 + n * 35}ms` }}
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
