"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { CalendarCheck, MapPin, Navigation, Phone } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  TARHEEL_BRAND as brand,
  TARHEEL_OFFICES as offices,
  TARHEEL_PHONE,
} from "@/lib/proposals/tarheel-public"

/**
 * Concept preview of the homepage location picker, in Tar Heel's own navy
 * and steel blue. Real office addresses; doctors and hours are placeholders
 * until kickoff. Imports public data only, never proposal copy.
 */
export function TarheelLocationPicker() {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const office = offices[active]

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = offices.length - 1
    let next: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index === 0 ? last : index - 1
    if (event.key === "Home") next = 0
    if (event.key === "End") next = last
    if (next === null) return
    event.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="text-[13px]" style={{ color: brand.ink }}>
      <p className="font-semibold tracking-tight" style={{ color: brand.navy }}>
        Find your office
      </p>
      <div
        role="tablist"
        aria-label="Tar Heel offices"
        className="mt-3 flex flex-wrap gap-1.5"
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
              onClick={() => setActive(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "min-h-8 rounded-full border px-3 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-10",
                selected
                  ? "border-transparent text-white"
                  : "border-[#0E3664]/15 bg-[#fff] hover:border-[#0E3664]/40",
              )}
              style={selected ? { backgroundColor: brand.navy, outlineColor: brand.steel } : { outlineColor: brand.steel }}
            >
              {item.city}
            </button>
          )
        })}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="mt-4 grid gap-4 rounded-xl border border-[#0E3664]/10 bg-[#F5F8FB] p-4 sm:grid-cols-[1.1fr_1fr]"
      >
        <div>
          <p className="text-[15px] font-semibold tracking-tight" style={{ color: brand.navy }}>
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
          <div className="mt-4 flex flex-wrap gap-2" aria-hidden="true">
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
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#164063]/60">
              Doctors here
            </p>
            <div className="mt-2 flex -space-x-2">
              {[0, 1, 2].map((n) => (
                <span
                  key={n}
                  className="size-8 rounded-full border-2 border-[#F5F8FB]"
                  style={{ backgroundColor: n === 0 ? brand.navy : n === 1 ? brand.steel : "#AFC6D3" }}
                />
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#164063]/60">
              Open days
            </p>
            <div className="mt-2 grid grid-cols-7 gap-1">
              {["M", "T", "W", "T", "F", "S", "S"].map((day, n) => (
                <span
                  key={`${day}-${n}`}
                  className="grid h-6 place-items-center rounded-md bg-[#E3EBF2] text-[10px] font-semibold text-[#164063]/55"
                >
                  {day}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
