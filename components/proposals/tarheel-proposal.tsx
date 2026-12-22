import type { CSSProperties, ReactNode } from "react"
import Image from "next/image"
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  Code2,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
  MousePointer2,
  Palette,
  Search,
  ShieldCheck,
  Smartphone,
  Smile,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

import { BrowserFrame } from "@/components/prism/browser-frame"
import { Marquee } from "@/components/prism/marquee"
import { PrismLogo } from "@/components/prism/prism-logo"
import { Eyebrow } from "@/components/prism/section"
import { SpotlightCard } from "@/components/prism/spotlight-card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  TARHEEL_CONTENT as c,
  type DeliverableIcon,
} from "@/lib/proposals/tarheel-content"
import {
  TARHEEL_BRAND as brand,
  TARHEEL_DOCTORS,
  TARHEEL_OFFICES,
} from "@/lib/proposals/tarheel-public"

import { TarheelLocationPicker } from "./tarheel-location-picker"
import { CountUp, InView } from "./tarheel-motion"
import { TarheelPrintButton } from "./tarheel-print-button"
import s from "./tarheel-proposal.module.css"

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Inline delay (ms) for a motion class, read by the CSS module as --d. */
function d(ms: number, extra?: CSSProperties): CSSProperties {
  return { "--d": ms, ...extra } as CSSProperties
}

/**
 * Splits a headline into masked words that slide up in sequence. The text
 * stays one string for screen readers and search (spaces are real text).
 */
function Words({
  text,
  hero = false,
  start = 0,
  step = 55,
}: {
  text: string
  hero?: boolean
  start?: number
  step?: number
}) {
  const words = text.split(" ")
  return (
    <>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className={s.mask}>
            <span className={cn(s.word, hero && s.heroWord)} style={d(start + index * step)}>
              {word}
            </span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  )
}

const SECTION = "relative py-16 sm:py-28"

function SectionIntro({
  label,
  id,
  title,
  className,
  children,
}: {
  label: string
  id: string
  title: string
  className?: string
  children?: ReactNode
}) {
  return (
    <InView className={cn("max-w-3xl", className)}>
      <div className={s.rise}>
        <Eyebrow>{label}</Eyebrow>
      </div>
      <h2 id={id} className="mt-5 text-balance text-title">
        <Words text={title} start={80} />
      </h2>
      {children}
    </InView>
  )
}

const ICONS: Record<DeliverableIcon, LucideIcon> = {
  locations: MapPin,
  doctors: Stethoscope,
  insurance: ShieldCheck,
  services: Smile,
  education: GraduationCap,
  scheduling: CalendarCheck,
  search: Search,
  mobile: Smartphone,
}

/** Short card titles; the body is the approved copy after its "Title:" lead. */
const TITLES: Record<DeliverableIcon, string> = {
  locations: "Location pages",
  doctors: "Doctor profiles",
  insurance: "Insurance showcase",
  services: "Services, made visual",
  education: "Continuing education hub",
  scheduling: "Easy scheduling",
  search: "Search and AI search",
  mobile: "Mobile-first",
}

/** Bento layout on a 12-column grid (2 columns from sm). */
const SPAN: Record<DeliverableIcon, string> = {
  locations: "sm:col-span-2 lg:col-span-8",
  doctors: "lg:col-span-4",
  insurance: "lg:col-span-6",
  search: "sm:col-span-2 lg:col-span-6",
  services: "lg:col-span-3",
  education: "lg:col-span-3",
  scheduling: "lg:col-span-3",
  mobile: "lg:col-span-3",
}

const ORDER: DeliverableIcon[] = [
  "locations",
  "doctors",
  "insurance",
  "search",
  "services",
  "education",
  "scheduling",
  "mobile",
]

function bodyOf(icon: DeliverableIcon, text: string) {
  const split = text.indexOf(": ")
  if (split <= 0 || split >= 48) return text
  const rest = text.slice(split + 2)
  // "Location pages for all seven offices: Raleigh, ..." keeps its count.
  const body = icon === "locations" ? `All seven offices: ${rest}` : rest
  return body.charAt(0).toUpperCase() + body.slice(1)
}

const CARD_SHADOW = "shadow-[0_1px_2px_rgb(14_54_100/8%),0_8px_24px_-12px_rgb(14_54_100/18%)]"

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/**
 * The unlocked proposal. Server component, rendered only when the page has
 * verified the signed session cookie. Prism's dark canvas carries the
 * proposal; the concept previews inside it use Tar Heel's own navy and
 * steel blue, so leadership sees their brand, elevated, not a new theme.
 * Motion lives in tarheel-proposal.module.css (see its header).
 */
export function TarheelProposal() {
  const build = Object.fromEntries(c.build.items.map((item) => [item.icon, item.text])) as Record<
    DeliverableIcon,
    string
  >

  return (
    <div className={cn(s.root, "dark relative isolate overflow-x-clip bg-background")}>
      <ProposalHeader />

      <main>
        <Hero />
        <Glance />
        <Heard />
        <Noticed />

        <section aria-labelledby="proposal-build" className={SECTION}>
          <div className="prism-container">
            <SectionIntro label={c.build.label} id="proposal-build" title="Everything on your list, designed to be seen, not read." />
            <ul className="mt-10 grid gap-3 sm:mt-14 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12">
              {ORDER.map((key) => (
                <li key={key} className={cn("keep flex", SPAN[key])}>
                  <BuildCard icon={key} title={TITLES[key]} text={bodyOf(key, build[key])} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Own />
        <Timeline />
        <Investment />
        <Why />
        <Next />
      </main>

      <ProposalFooter />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */

function ProposalHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-background/70 backdrop-blur-xl backdrop-saturate-150 print:static print:bg-transparent">
      <div className="prism-container flex h-14 items-center gap-2.5 sm:gap-3">
        <PrismLogo className="shrink-0" />
        <span aria-hidden="true" className="text-subtle">
          ×
        </span>
        <span className="truncate text-sm font-medium tracking-tight">
          Tar Heel<span className="hidden sm:inline"> Periodontics</span>
        </span>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-1 text-[12px] text-muted-foreground md:inline-flex">
            <Lock aria-hidden="true" className="size-3" />
            Private proposal
          </span>
          <TarheelPrintButton />
        </div>
      </div>
      {/* Reading progress: a spectrum hairline driven by page scroll. */}
      <span
        aria-hidden="true"
        className={cn(s.progress, "absolute inset-x-0 -bottom-px h-px")}
        style={{ background: "var(--spectrum)" }}
      />
    </header>
  )
}

function ProposalFooter() {
  return (
    <footer className="border-t border-white/[0.07] pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="prism-container flex flex-col gap-4 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
        <PrismLogo />
        <p>Prepared for Tar Heel Periodontics and Implant Dentistry · December 2026</p>
      </div>
    </footer>
  )
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section aria-labelledby="proposal-hero" className="relative pt-14 pb-20 sm:pt-24 sm:pb-28">
      <HeroBackdrop />

      <div className="prism-container">
        <div className={s.heroRise} style={d(0)}>
          <Eyebrow className="max-w-[19rem] sm:max-w-none">{c.hero.eyebrow}</Eyebrow>
        </div>
        <h1 id="proposal-hero" className="mt-6 max-w-5xl text-balance text-display sm:mt-7">
          <Words text={c.hero.headline} hero start={120} step={65} />
        </h1>
        <p className={cn(s.heroRise, "mt-6 max-w-2xl text-pretty text-lead text-muted-foreground sm:mt-7")} style={d(620)}>
          {c.hero.subhead}
        </p>
        <div className={cn(s.heroRise, "mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-8")} style={d(760)}>
          <p className="font-mono text-[12px] text-subtle">{c.hero.meta}</p>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-3 py-1 text-[12px] text-muted-foreground">
            <span className="prism-live-dot" aria-hidden="true" />
            Review on Dec 21 · Call on Dec 29
          </span>
        </div>

        <figure className="keep mt-12 sm:mt-20">
          <div className={s.frame}>
            <ConceptFrame url="tarheelperio.com">
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                <ConceptHomepageBand />
                <div className="border-t border-[#0E3664]/10 bg-[#fff] p-5 sm:p-7 lg:border-t-0 lg:border-l">
                  <TarheelLocationPicker />
                </div>
              </div>
            </ConceptFrame>
          </div>
          <figcaption className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-subtle">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase">
              <Sparkles aria-hidden="true" className="size-3" />
              Concept preview
            </span>
            <span>Your real offices, in your own colors. Tap one. The final design comes in week 2.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

/** Navy aurora, a passing light beam, and the grid. Decorative and paused off screen. */
function HeroBackdrop() {
  return (
    <div aria-hidden="true" data-loop className="pointer-events-none absolute inset-0 -z-10 overflow-hidden print:hidden">
      <div
        className={cn(s.auroraA, "absolute -top-[30vmax] -left-[20vmax] size-[80vmax] rounded-full opacity-90")}
        style={{ background: `radial-gradient(circle at center, ${brand.navy} 0%, ${brand.navy}66 35%, transparent 68%)` }}
      />
      <div
        className={cn(s.auroraB, "absolute -top-[22vmax] -right-[26vmax] size-[70vmax] rounded-full opacity-60")}
        style={{ background: `radial-gradient(circle at center, ${brand.steel}55 0%, oklch(0.66 0.16 258 / 18%) 40%, transparent 68%)` }}
      />
      <div
        className={cn(s.beam, "absolute top-[8%] left-0 h-[2px] w-[60%] opacity-0")}
        style={{ background: "linear-gradient(90deg, transparent, oklch(1 0 0 / 55%), transparent)" }}
      />
      <div className="absolute inset-0 bg-grid opacity-[0.35] mask-fade-b" />
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-background" />
    </div>
  )
}

/** Light browser window for the concept previews (Tar Heel's site is light). */
function ConceptFrame({ url, children, className }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-white/10 bg-[#fff] shadow-[0_50px_140px_-40px_oklch(0.2_0.08_255/95%),0_0_0_1px_color-mix(in_srgb,var(--color-white)_5%,transparent)]",
        className,
      )}
    >
      <div className="flex h-9 items-center gap-1.5 border-b border-[#0E3664]/10 bg-[#F2F5F8] px-4" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[#FF5F57]/70" />
        <span className="size-2.5 rounded-full bg-[#FEBC2E]/70" />
        <span className="size-2.5 rounded-full bg-[#28C840]/70" />
        <span className="mx-auto flex items-center gap-1.5 rounded-md bg-[#fff] px-3 py-0.5 font-mono text-[11px] text-[#164063]/70">
          <Lock className="size-2.5" />
          {url}
        </span>
        <span className="w-[42px]" />
      </div>
      {children}
    </div>
  )
}

function ConceptHomepageBand() {
  return (
    <div
      aria-hidden="true"
      className="relative flex min-h-[17.5rem] flex-col justify-between overflow-hidden p-5 text-white sm:min-h-[20rem] sm:p-8"
      style={{ background: `linear-gradient(155deg, ${brand.navy} 0%, #0A2A4E 55%, #123F66 100%)` }}
    >
      <div
        className="pointer-events-none absolute -right-28 -bottom-28 size-80 rounded-full opacity-50"
        style={{ background: `radial-gradient(circle, ${brand.steel} 0%, transparent 65%)` }}
      />
      <div className="relative flex items-center justify-between gap-4 text-[12px]">
        <span className="font-semibold tracking-tight">
          Tar Heel Periodontics
          <span className="block text-[10px] font-normal tracking-[0.12em] text-white/60 uppercase">
            and Implant Dentistry
          </span>
        </span>
        <span className="hidden gap-4 text-white/70 sm:flex">
          <span>Offices</span>
          <span>Doctors</span>
          <span>Services</span>
          <span>CE</span>
        </span>
        <span className="flex flex-col gap-1 sm:hidden">
          <span className="h-px w-4 bg-white/80" />
          <span className="h-px w-4 bg-white/80" />
          <span className="h-px w-3 bg-white/80" />
        </span>
      </div>
      <div className="relative mt-8">
        <p className={cn(s.heroRise, "text-[10.5px] tracking-[0.16em] text-white/60 uppercase")} style={d(900)}>
          Seven offices across the Triangle
        </p>
        <p className="mt-3 max-w-sm text-[clamp(1.55rem,1.2rem+1.6vw,2.4rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
          <Words text="Your Health. Your Life. Our Passion." hero start={1000} step={70} />
        </p>
        <div className={cn(s.heroRise, "mt-6 flex flex-wrap gap-2 text-[12px] font-medium")} style={d(1450)}>
          <span className="inline-flex h-9 items-center rounded-full px-4 text-white" style={{ backgroundColor: brand.steel }}>
            Schedule an appointment
          </span>
          <span className="inline-flex h-9 items-center rounded-full border border-white/25 px-4 text-white/90">
            Meet the doctors
          </span>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* At a glance, heard, noticed                                         */
/* ------------------------------------------------------------------ */

function Glance() {
  return (
    <section aria-labelledby="proposal-glance" className="relative pt-2 pb-16 sm:pb-28">
      <div className="prism-container">
        <SectionIntro label={c.glance.label} id="proposal-glance" title={c.glance.headline} />
        <InView className="keep relative mt-8 overflow-hidden rounded-3xl border border-border bg-card sm:mt-10">
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
            {c.glance.items.map((item, index) => (
              <li
                key={item.term}
                className={cn(
                  s.rise,
                  "px-5 py-5 sm:p-8",
                  index > 0 && "border-t border-border",
                  index === 1 && "sm:border-t-0 sm:border-l",
                  index === 2 && "lg:border-t-0 lg:border-l",
                  index === 3 && "sm:border-l lg:border-t-0",
                )}
                style={d(index * 90)}
              >
                <div className="flex items-center justify-between gap-4 sm:block">
                  <div className="min-w-0">
                    <p className="text-eyebrow text-subtle">{item.term}</p>
                    <p className="mt-1.5 text-pretty text-[13px] text-muted-foreground sm:hidden">{item.detail}</p>
                  </div>
                  <p className="shrink-0 text-right text-[1.75rem] leading-none font-semibold tracking-[-0.045em] whitespace-nowrap sm:mt-5 sm:text-left sm:text-[clamp(1.9rem,1.5rem+1.3vw,2.6rem)]">
                    <CountUp value={item.value} />
                  </p>
                </div>
                <p className="mt-3 hidden text-pretty text-sm text-muted-foreground sm:block">{item.detail}</p>
              </li>
            ))}
          </ul>
          <span
            aria-hidden="true"
            className={cn(s.sheen, "pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] print:hidden")}
            style={d(500, { background: "linear-gradient(90deg, transparent, oklch(1 0 0 / 7%), transparent)" })}
          />
        </InView>
      </div>
    </section>
  )
}

function Heard() {
  return (
    <section aria-labelledby="proposal-heard" className={SECTION}>
      <div className="prism-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionIntro label={c.heard.label} id="proposal-heard" title="Your brief, as we heard it.">
            <p className="mt-5 max-w-sm text-pretty text-muted-foreground">From our call with Melissa on December 11.</p>
          </SectionIntro>
        </div>
        <ol className="border-t border-border">
          {c.heard.items.map((item, index) => (
            <li
              key={item}
              className={cn(s.heardLine, "grid grid-cols-[2.25rem_1fr] gap-3 border-b border-border py-5 sm:grid-cols-[3rem_1fr] sm:gap-4 sm:py-7")}
            >
              <span className="pt-1 font-mono text-[12px] text-subtle tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="text-pretty text-[1.0625rem] leading-relaxed text-foreground/90 sm:text-lead">{item}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const ISSUE = "oklch(0.75 0.17 55)" // spectrum orange: colour means change

function Noticed() {
  return (
    <section aria-labelledby="proposal-noticed" className={SECTION}>
      <div className="prism-container">
        <SectionIntro label={c.noticed.label} id="proposal-noticed" title={c.noticed.headline} />
        <ul className="mt-10 grid gap-3 sm:gap-4 md:grid-cols-3">
          {c.noticed.items.map((item, index) => (
            <li key={item.where} className="keep flex">
              <InView className="flex w-full flex-col rounded-3xl border border-border bg-card p-2">
                <div aria-hidden="true" className="relative h-32 overflow-hidden rounded-[1.1rem] border border-white/[0.06] bg-background/70 p-4">
                  {index === 0 ? <NoticedOffices /> : index === 1 ? <NoticedDoctors /> : <NoticedCe />}
                </div>
                <div className={cn(s.rise, "p-4 sm:p-5")} style={d(300)}>
                  <p className="flex items-center justify-between gap-3">
                    <span className="text-eyebrow text-subtle">{item.where}</span>
                    <span className="font-mono text-[10px] text-subtle">tarheelperio.com</span>
                  </p>
                  <p className="mt-3 text-pretty text-foreground/90">{item.text}</p>
                </div>
              </InView>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function NoticedOffices() {
  const missing = new Set(["Pittsboro", "Fuquay-Varina"])
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-wrap gap-1.5">
        {TARHEEL_OFFICES.map((office, index) => {
          const gone = missing.has(office.city)
          return (
            <span
              key={office.city}
              className={cn(
                s.pop,
                "relative inline-flex h-6 items-center rounded-full border px-2.5 text-[11px]",
                gone ? "border-dashed text-subtle" : "border-white/15 text-foreground/85",
              )}
              style={d(index * 60, gone ? { borderColor: ISSUE, color: ISSUE } : undefined)}
            >
              {office.city}
            </span>
          )
        })}
      </div>
      <p className={cn(s.rise, "font-mono text-[10.5px] tracking-[0.12em] text-subtle uppercase")} style={d(520)}>
        <span style={{ color: ISSUE }}>5</span> of 7 named
      </p>
    </div>
  )
}

function NoticedDoctors() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="grid grid-cols-8 gap-1.5">
        {TARHEEL_DOCTORS.map((doctor, index) => (
          <span key={doctor.name} className={cn(s.pop, "relative")} style={d(index * 55)}>
            <span className="grid aspect-square place-items-center rounded-full bg-white/[0.08] text-[9.5px] font-semibold text-foreground/80">
              {doctor.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
            </span>
            <span
              className={cn(s.pop, "absolute -top-1 -right-1 grid size-3.5 place-items-center rounded-full text-[8px] font-bold text-background")}
              style={d(520 + index * 55, { backgroundColor: ISSUE })}
            >
              ?
            </span>
          </span>
        ))}
      </div>
      <p className={cn(s.rise, "font-mono text-[10.5px] tracking-[0.12em] text-subtle uppercase")} style={d(700)}>
        Office: <span style={{ color: ISSUE }}>unknown</span>
      </p>
    </div>
  )
}

function NoticedCe() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className={cn(s.rise, "relative rounded-lg px-3 py-2.5 text-[12px] font-semibold text-white")} style={d(0, { backgroundColor: brand.navy })}>
        <span className="relative inline-block">
          2025
          <span
            className={cn(s.lineX, "absolute top-1/2 -right-0.5 -left-0.5 h-[2px] -translate-y-1/2 rounded-full")}
            style={d(500, { backgroundColor: ISSUE })}
          />
        </span>{" "}
        CE Course Schedule Coming Soon
      </div>
      <div className="flex items-center justify-between">
        <p className={cn(s.rise, "font-mono text-[10.5px] tracking-[0.12em] text-subtle uppercase")} style={d(700)}>
          Still live
        </p>
        <span
          className={cn(s.pop, "rounded-md border px-2 py-0.5 font-mono text-[10.5px] tracking-[0.08em] uppercase")}
          style={d(900, { borderColor: ISSUE, color: ISSUE })}
        >
          Dec 2026
        </span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* What we'll build                                                    */
/* ------------------------------------------------------------------ */

function BuildCard({ icon, title, text }: { icon: DeliverableIcon; title: string; text: string }) {
  const Icon = ICONS[icon]
  return (
    <SpotlightCard className="flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card">
      <InView
        amount={0.35}
        className="relative min-h-44 flex-1 overflow-hidden border-b border-border bg-[#F4F7FA] p-4 sm:p-5 print:min-h-0"
      >
        <div aria-hidden="true" className="h-full">
          <BuildVisual icon={icon} />
        </div>
      </InView>
      <div className="p-5 sm:p-6">
        <h3 className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
          <Icon aria-hidden="true" className="size-4.5 text-muted-foreground" />
          {title}
        </h3>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </SpotlightCard>
  )
}

function Bar({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span className={cn("block h-2 rounded-full", s.skeleton, className)} style={style} />
}

function BuildVisual({ icon }: { icon: DeliverableIcon }) {
  switch (icon) {
    case "locations":
      return <OfficeMap />
    case "doctors":
      return (
        <ul className="grid gap-2">
          {TARHEEL_DOCTORS.slice(0, 4).map((doctor, index) => (
            <li
              key={doctor.name}
              className={cn(s.slide, "flex items-center gap-3 rounded-xl bg-[#fff] p-2.5", CARD_SHADOW)}
              style={d(index * 110)}
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white"
                style={{ backgroundColor: index % 2 ? brand.steel : brand.navy }}
              >
                {doctor.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span className="min-w-0 text-[12px] leading-tight" style={{ color: brand.ink }}>
                <span className="block truncate font-semibold" style={{ color: brand.navy }}>
                  Dr. {doctor.name}
                </span>
                <span className="text-[11px] opacity-70">{doctor.credentials}</span>
              </span>
              <Bar className="ml-auto w-10 shrink-0 sm:w-12" />
            </li>
          ))}
          <li className={cn(s.rise, "pl-1 text-[11px] font-medium")} style={d(520, { color: brand.ink })}>
            + {TARHEEL_DOCTORS.length - 4} more doctors
          </li>
        </ul>
      )
    case "insurance":
      return (
        <div className="flex h-full flex-col justify-center gap-3">
          <p className="flex items-center justify-between gap-3 text-[12px] font-semibold" style={{ color: brand.navy }}>
            In-network with your plan
            <span
              className={cn(s.pop, "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] text-white")}
              style={d(300, { backgroundColor: brand.steel })}
            >
              <Check className="size-3" />
              Accepted
            </span>
          </p>
          <div className="-mx-4 grid gap-2 sm:-mx-5">
            {[
              [72, 96, 64, 88, 80, 104, 68],
              [88, 64, 100, 76, 92, 60, 84],
            ].map((widths, row) => (
              <Marquee key={row} duration={row ? 34 : 26} gap="0.5rem" reverse={row === 1}>
                {widths.map((width, index) => (
                  <span key={index} className={cn("flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#fff] px-3", CARD_SHADOW)}>
                    <ShieldCheck className="size-4" style={{ color: row ? brand.navy : brand.steel }} />
                    <Bar style={{ width }} />
                  </span>
                ))}
              </Marquee>
            ))}
          </div>
          <p className="text-[11px]" style={{ color: brand.ink, opacity: 0.7 }}>
            Your plan logos, scrolling. We add every one at kickoff.
          </p>
        </div>
      )
    case "search":
      return (
        <div className="relative flex h-full flex-col gap-3">
          <div
            className={cn(s.pop, "ml-auto max-w-[88%] origin-bottom-right rounded-2xl rounded-br-md px-3.5 py-2 text-[12px] text-white")}
            style={d(100, { backgroundColor: brand.navy })}
          >
            Where can I get dental implants near Cary, NC?
          </div>
          <div className={cn(s.typing, "absolute top-14 left-0 gap-1 rounded-2xl rounded-bl-md bg-[#fff] px-3.5 py-3", CARD_SHADOW)}>
            {[0, 1, 2].map((n) => (
              <span key={n} className="size-1.5 rounded-full" style={{ backgroundColor: brand.steel }} />
            ))}
          </div>
          <div className={cn(s.rise, "max-w-[94%] rounded-2xl rounded-bl-md bg-[#fff] p-3.5", CARD_SHADOW)} style={d(1150)}>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: brand.steel }}>
              <Sparkles className="size-3" />
              AI answer
            </p>
            <p className="mt-2 text-[12.5px] leading-snug" style={{ color: brand.ink }}>
              <span className="relative font-semibold" style={{ color: brand.navy }}>
                Tar Heel Periodontics and Implant Dentistry
                <span
                  className={cn(s.lineX, "absolute -bottom-0.5 left-0 h-[3px] w-full rounded-full")}
                  style={d(1600, { backgroundColor: `${brand.steel}66` })}
                />
              </span>{" "}
              has a Cary office at 3100 NC Hwy 55 and six more across the Triangle.
            </p>
            <div className="mt-2.5 grid gap-1.5">
              <Bar className="w-11/12" />
              <Bar className="w-2/3" />
            </div>
            <p
              className={cn(s.pop, "mt-3 inline-flex items-center gap-1 rounded-full bg-[#F2F5F8] px-2 py-0.5 font-mono text-[10px]")}
              style={d(1800, { color: brand.ink })}
            >
              tarheelperio.com/locations/cary
            </p>
          </div>
          <p className="mt-auto text-[11px]" style={{ color: brand.ink, opacity: 0.7 }}>
            The answer we are building toward.
          </p>
        </div>
      )
    case "services":
      return (
        <ul className="grid grid-cols-2 gap-2">
          {["Implants", "All-on-X", "Gum disease", "Grafting", "Laser therapy", "Sedation"].map((name, index) => (
            <li
              key={name}
              className={cn(s.pop, "flex items-center gap-2 rounded-xl bg-[#fff] p-2.5 text-[12px] font-medium lg:justify-center lg:px-2 lg:text-[11.5px]", CARD_SHADOW)}
              style={d(index * 80, { color: brand.navy })}
            >
              <span
                className="size-5 shrink-0 rounded-md lg:hidden"
                style={{
                  background: `linear-gradient(135deg, ${index % 2 ? brand.steel : brand.navy}, ${index % 2 ? "#9CC0CF" : brand.steel})`,
                }}
              />
              <span className="truncate">{name}</span>
            </li>
          ))}
        </ul>
      )
    case "education":
      return (
        <div className={cn(s.rise, "rounded-2xl bg-[#fff] p-4", CARD_SHADOW)} style={d(0)}>
          <p className="text-[10px] font-semibold tracking-[0.14em] uppercase" style={{ color: brand.steel }}>
            CE course · Referring doctors
          </p>
          <Bar className="mt-3 h-3 w-4/5" />
          <Bar className="mt-2 w-1/2" />
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E3EBF2]">
            <span className={cn(s.lineX, "block h-full w-2/3 rounded-full")} style={d(450, { backgroundColor: brand.steel })} />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-[11px]" style={{ color: brand.ink }}>
              <CalendarCheck className="size-3.5" />
              <Bar className="w-14" />
            </span>
            <span
              className={cn(s.pop, "inline-flex h-8 items-center rounded-full px-3.5 text-[12px] font-medium text-white")}
              style={d(700, { backgroundColor: brand.navy })}
            >
              Register
            </span>
          </div>
        </div>
      )
    case "scheduling":
      return (
        <div data-loop className="relative grid h-full min-h-36 place-items-center">
          <span
            className={cn(s.press, "relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12px] font-medium text-white shadow-[0_10px_30px_-10px_rgb(89_152_172/80%)]")}
            style={{ backgroundColor: brand.steel }}
          >
            <CalendarCheck className="size-4" />
            Book a visit
            <MousePointer2
              className={cn(s.cursor, "absolute top-6 left-[62%] size-5 fill-[#0E3664] stroke-white opacity-0")}
              strokeWidth={1.5}
            />
          </span>
          <span
            className={cn(s.toast, "absolute bottom-1 left-1/2 -ml-[4.5rem] inline-flex w-36 items-center justify-center gap-1.5 rounded-full bg-[#fff] py-1.5 text-[11px] font-semibold opacity-0", CARD_SHADOW)}
            style={{ color: brand.navy }}
          >
            <Check className="size-3.5" style={{ color: brand.steel }} />
            Request sent
          </span>
        </div>
      )
    case "mobile":
      return (
        <div data-loop className="grid h-full min-h-36 place-items-center">
          <div className="relative h-40 w-[5.25rem] overflow-hidden rounded-[16px] border-[3px] border-[#0E3664] bg-[#fff] shadow-[0_16px_30px_-14px_rgb(14_54_100/60%)]">
            <span className="absolute top-1 left-1/2 z-10 h-1.5 w-6 -translate-x-1/2 rounded-full bg-[#0E3664]" />
            <div className={cn(s.phoneScroll, "grid gap-2 pb-2")}>
              <div className="h-16" style={{ background: `linear-gradient(155deg, ${brand.navy}, #123F66)` }} />
              <div className="grid gap-1.5 px-2">
                <Bar className="h-1.5 w-full" />
                <Bar className="h-1.5 w-2/3" />
                <span className="mt-1 block h-4 rounded-full" style={{ backgroundColor: brand.steel }} />
              </div>
              <div className="mx-2 h-10 rounded-md bg-[#E3EBF2]" />
              <div className="grid grid-cols-2 gap-1 px-2">
                <span className="h-7 rounded-md bg-[#E3EBF2]" />
                <span className="h-7 rounded-md bg-[#E3EBF2]" />
                <span className="h-7 rounded-md bg-[#E3EBF2]" />
                <span className="h-7 rounded-md bg-[#E3EBF2]" />
              </div>
              <div className="mx-2 h-12 rounded-md" style={{ backgroundColor: `${brand.navy}22` }} />
            </div>
          </div>
        </div>
      )
  }
}

/**
 * The seven offices plotted from their real coordinates (approximate, for
 * shape only), so leadership sees the footprint the site has to carry.
 */
const MAP_POINTS = [
  { city: "Wake Forest", x: 288, y: 26, anchor: "end" as const, dx: -11, dy: 5 },
  { city: "Raleigh", x: 252, y: 55, anchor: "start" as const, dx: 11, dy: 5 },
  { city: "Durham", x: 130, y: 52, anchor: "end" as const, dx: -11, dy: 5 },
  { city: "Cary", x: 149, y: 83, anchor: "start" as const, dx: 11, dy: 5 },
  { city: "Pittsboro", x: 40, y: 121, anchor: "start" as const, dx: 11, dy: 5 },
  { city: "Garner", x: 239, y: 125, anchor: "start" as const, dx: 11, dy: 5 },
  { city: "Fuquay-Varina", x: 179, y: 177, anchor: "start" as const, dx: 11, dy: 5 },
]

/** A ring around the Triangle in geographic order, closed back to Wake Forest. */
const RING = ["Wake Forest", "Raleigh", "Garner", "Fuquay-Varina", "Pittsboro", "Durham"]
const MAP_ROUTE =
  RING.map((city, i) => {
    const p = MAP_POINTS.find((point) => point.city === city)!
    return `${i ? "L" : "M"}${p.x} ${p.y}`
  }).join(" ") + " Z"

function OfficeMap() {
  return (
    <div className="flex h-full flex-col">
      <p className="flex items-center justify-between gap-3 text-[12px] font-semibold" style={{ color: brand.navy }}>
        Seven offices, one site
        <span className="font-mono text-[10px] font-normal tracking-[0.12em] uppercase opacity-60">Triangle, NC</span>
      </p>
      <svg viewBox="0 0 340 200" className="mt-3 h-auto w-full max-w-xl self-center overflow-visible" role="presentation">
        <defs>
          <radialGradient id="th-map-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={brand.steel} stopOpacity="0.4" />
            <stop offset="100%" stopColor={brand.steel} stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill="none" stroke={brand.navy} strokeOpacity="0.2" strokeWidth="1.25" strokeLinecap="round">
          <path d={MAP_ROUTE} pathLength={600} strokeDasharray="600" className={s.draw} style={d(200, { "--len": 600 } as CSSProperties)} />
          {/* Spokes from Cary, the middle of the footprint. */}
          {["M149 83 L252 55", "M149 83 L130 52", "M149 83 L179 177", "M149 83 L40 121"].map((path, index) => (
            <path
              key={path}
              d={path}
              pathLength={100}
              strokeDasharray="3 5"
              strokeOpacity="0.6"
              className={s.fade}
              style={d(1300 + index * 90)}
            />
          ))}
        </g>
        <g data-loop>
          {MAP_POINTS.map((point, index) => (
            <g key={point.city}>
              <circle
                cx={point.x}
                cy={point.y}
                r="9"
                fill={brand.steel}
                className={s.ping}
                style={d(index * 380, { transformBox: "fill-box", transformOrigin: "center" })}
              />
              <circle cx={point.x} cy={point.y} r="20" fill="url(#th-map-glow)" />
              <circle
                cx={point.x}
                cy={point.y}
                r="6"
                fill={brand.navy}
                stroke="#fff"
                strokeWidth="2.25"
                className={s.pop}
                style={d(250 + index * 120, { transformBox: "fill-box", transformOrigin: "center" })}
              />
              <text
                x={point.x + point.dx}
                y={point.y + point.dy}
                textAnchor={point.anchor}
                fontWeight="600"
                fill={brand.ink}
                className={cn(s.fade, "text-[15px] sm:text-[11.5px]")}
                style={d(400 + index * 120)}
              >
                {point.city}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Ownership, timeline, investment                                     */
/* ------------------------------------------------------------------ */

function Own() {
  const deeds = [
    { icon: Palette, name: "The design" },
    { icon: FileText, name: "The content" },
    { icon: Code2, name: "The code" },
  ]
  return (
    <section aria-labelledby="proposal-own" className={SECTION}>
      <div className="prism-container">
        <SpotlightCard beam className="keep relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-48 -right-48 size-[34rem] rounded-full opacity-70 print:hidden"
            style={{ background: `radial-gradient(circle, ${brand.navy} 0%, transparent 65%)` }}
          />
          <InView className="relative grid gap-9 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <div className={s.rise}>
                <Eyebrow>{c.own.label}</Eyebrow>
              </div>
              <h2 id="proposal-own" className="mt-5 text-balance text-display">
                <Words text={c.own.headline} start={80} step={70} />
              </h2>
              <p className={cn(s.rise, "mt-6 max-w-xl text-pretty text-lead text-muted-foreground")} style={d(450)}>
                {c.own.body}
              </p>
            </div>
            <ul className="grid gap-2.5 sm:gap-3">
              {deeds.map(({ icon: Icon, name }, index) => (
                <li
                  key={name}
                  className={cn(s.slide, "flex items-center gap-4 rounded-2xl border border-border bg-background/60 px-4 py-3.5 sm:px-5 sm:py-4")}
                  style={d(600 + index * 140)}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                  <span className="text-[17px] font-medium tracking-tight">{name}</span>
                  <span className={cn(s.pop, "ml-auto inline-flex items-center gap-1.5 rounded-full bg-live/10 px-2.5 py-1 text-[13px] text-live")} style={d(900 + index * 140)}>
                    <Check aria-hidden="true" className="size-3.5" />
                    Yours
                  </span>
                </li>
              ))}
            </ul>
          </InView>
        </SpotlightCard>
      </div>
    </section>
  )
}

function Timeline() {
  const step = 320
  return (
    <section aria-labelledby="proposal-timeline" className={SECTION}>
      <div className="prism-container">
        <SectionIntro label={c.timeline.label} id="proposal-timeline" title={c.timeline.headline} />
        <InView as="ol" className="relative mt-12 grid gap-9 md:mt-16 md:grid-cols-4 md:gap-6">
          {/* Track: faint rail plus a spectrum line that draws kickoff to launch. */}
          <span aria-hidden="true" className="absolute top-[7px] right-0 left-0 hidden h-px bg-white/[0.08] md:block" />
          <span
            aria-hidden="true"
            className={cn(s.lineX, "absolute top-[7px] right-0 left-0 hidden h-px md:block")}
            style={d(150, { background: "linear-gradient(90deg, var(--spectrum-blue), var(--spectrum-green))" })}
          />
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-white/[0.08] md:hidden" />
          <span
            aria-hidden="true"
            className={cn(s.lineY, "absolute top-2 bottom-2 left-[7px] w-px md:hidden")}
            style={d(150, { background: "linear-gradient(180deg, var(--spectrum-blue), var(--spectrum-green))" })}
          />
          {c.timeline.steps.map((item, index) => {
            const last = index === c.timeline.steps.length - 1
            return (
              <li key={item.week} className="keep relative pl-9 md:pl-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    s.pop,
                    "absolute top-0 left-0 grid size-[15px] place-items-center rounded-full border bg-background",
                    last ? "border-live" : "border-white/40",
                  )}
                  style={d(150 + index * step)}
                >
                  <span className={cn("size-[5px] rounded-full", last ? "bg-live" : "bg-white/70")} />
                  {last ? <span className={cn(s.ping, "absolute inset-0 rounded-full border border-live")} data-loop style={d(2000)} /> : null}
                </span>
                <div className={s.rise} style={d(250 + index * step)}>
                  <p className="font-mono text-[12px] tracking-[0.14em] text-subtle uppercase md:mt-8">{item.week}</p>
                  <p className="mt-2 text-heading">{item.name}</p>
                  <p className="mt-2.5 max-w-xs text-pretty text-sm text-muted-foreground">{item.text}</p>
                </div>
              </li>
            )
          })}
        </InView>
        <p className="mt-10 text-sm text-subtle sm:mt-12">{c.timeline.note}</p>
      </div>
    </section>
  )
}

function Investment() {
  const space = c.investment.price.indexOf(" ")
  const amount = space > 0 ? c.investment.price.slice(0, space) : c.investment.price
  const unit = space > 0 ? c.investment.price.slice(space + 1) : ""
  return (
    <section aria-labelledby="proposal-investment" className={SECTION}>
      <div className="prism-container">
        <SectionIntro label={c.investment.label} id="proposal-investment" title="One plan, one monthly price." />
        <InView className="mt-8 sm:mt-10">
          <SpotlightCard beam className={cn(s.rise, "keep grid overflow-hidden rounded-[2rem] border border-border bg-card lg:grid-cols-[1fr_1.15fr]")}>
            <div className="relative flex flex-col justify-between gap-8 overflow-hidden border-b border-border p-6 sm:gap-10 sm:p-10 lg:border-r lg:border-b-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-40 -left-32 size-[26rem] rounded-full opacity-60 print:hidden"
                style={{ background: `radial-gradient(circle, ${brand.navy} 0%, transparent 65%)` }}
              />
              <div className="relative">
                <p className="text-eyebrow text-subtle">{c.investment.plan}</p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:mt-6">
                  <span className="text-[clamp(3.6rem,2.6rem+4vw,6rem)] leading-none font-semibold tracking-[-0.06em]">
                    <CountUp value={amount} duration={1600} />
                  </span>
                  <span className="text-lead text-muted-foreground">{unit}</span>
                </p>
                <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-3 py-1 text-sm text-muted-foreground">
                  <span className="prism-live-dot" aria-hidden="true" />
                  {c.investment.line}
                </p>
              </div>
              <p className="relative max-w-sm text-pretty text-sm text-subtle-foreground">{c.investment.footnote}</p>
            </div>
            <div className="p-6 sm:p-10">
              <p className="text-eyebrow text-subtle">Included</p>
              <ul className="mt-5 grid gap-4 sm:mt-6">
                {c.investment.includes.map((item, index) => (
                  <li key={item} className={cn(s.slide, "flex gap-3.5 text-pretty text-foreground/90")} style={d(400 + index * 110)}>
                    <span className={cn(s.pop, "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-live/12 text-live print:bg-transparent")} style={d(480 + index * 110)}>
                      <Check aria-hidden="true" className="size-3.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </SpotlightCard>
        </InView>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Why Prism, next steps                                               */
/* ------------------------------------------------------------------ */

function Why() {
  return (
    <section aria-labelledby="proposal-why" className={SECTION}>
      <div className="prism-container grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <SectionIntro label={c.why.label} id="proposal-why" title="A partner, not a vendor." />
          <InView as="ul" className="mt-8 grid gap-2.5 sm:mt-10 sm:gap-3">
            {c.why.items.map((item, index) => (
              <li
                key={item.text}
                className={cn(s.rise, "flex gap-4 rounded-2xl border border-border bg-card p-4 text-pretty text-muted-foreground sm:p-5")}
                style={d(index * 110)}
              >
                <span className="font-mono text-[12px] text-subtle tabular-nums">0{index + 1}</span>
                <span>
                  {item.lead ? <span className="text-foreground">{item.lead}: </span> : null}
                  {item.text}
                </span>
              </li>
            ))}
          </InView>
        </div>
        <InView as="figure" className="keep">
          <div className="relative pr-[12%] pb-[16%]">
            <div className={s.rise} style={d(150)}>
              <BrowserFrame
                src="/case-studies/coast-periodontics-and-laser-surgery-home-desktop.jpg"
                alt="The Coast Periodontics and Laser Surgery homepage, designed and built by Prism"
                url="coastperiodontics.com"
                sizes="(min-width: 1024px) 45vw, 90vw"
              />
            </div>
            <div className={cn(s.rise, "absolute right-0 bottom-0 w-[30%]")} style={d(420)}>
              <div className="dark overflow-hidden rounded-[18%/8.5%] border-[3px] border-[#26262b] bg-black shadow-[0_30px_60px_-20px_var(--shade),0_0_0_1px_color-mix(in_srgb,var(--color-white)_8%,transparent)]">
                <Image
                  src="/case-studies/coast-periodontics-and-laser-surgery-home-mobile.jpg"
                  alt="The same Coast Periodontics site on a phone"
                  width={780}
                  height={1688}
                  sizes="(min-width: 1024px) 14vw, 30vw"
                  className="aspect-[9/18] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
          <figcaption className={cn(s.rise, "mt-4 text-[13px] text-subtle")} style={d(300)}>
            Coast Periodontics and Laser Surgery, San Luis Obispo, on desktop and phone. The Prism site whose footer may have brought you here.
          </figcaption>
        </InView>
      </div>
    </section>
  )
}

const NEXT_DATES = [
  { month: "Dec", day: "21" },
  { month: "Dec", day: "29" },
  { month: "Days", day: "30" },
]

function Next() {
  return (
    <section aria-labelledby="proposal-next" className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[36rem] print:hidden"
        style={{ background: `radial-gradient(60% 65% at 50% 100%, ${brand.navy}cc 0%, transparent 75%)` }}
      />
      <div className="prism-container">
        <SectionIntro label={c.next.label} id="proposal-next" title="Three steps from here to live." />
        <InView as="ol" className="mt-8 grid gap-3 sm:mt-10 sm:gap-4 md:grid-cols-3">
          {c.next.steps.map((step, index) => (
            <li key={step} className={cn(s.rise, "keep flex gap-4 rounded-2xl border border-border bg-card p-4 sm:gap-5 sm:p-6")} style={d(index * 120)}>
              <span
                aria-hidden="true"
                className={cn(s.flip, "flex size-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-background")}
                style={d(150 + index * 120)}
              >
                <span className="w-full bg-white/[0.07] py-0.5 text-center font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                  {NEXT_DATES[index]?.month}
                </span>
                <span className="flex-1 pt-1 text-[22px] leading-none font-semibold tracking-tight">
                  {NEXT_DATES[index]?.day}
                </span>
              </span>
              <p className="self-center text-pretty text-foreground/90">{step}</p>
            </li>
          ))}
        </InView>

        <InView className="mt-14 flex flex-col items-start gap-8 border-t border-border pt-10 sm:mt-16 sm:pt-12 lg:flex-row lg:items-end lg:justify-between">
          <p className={cn(s.rise, "max-w-2xl text-pretty text-[clamp(1.45rem,1.2rem+1.3vw,2.25rem)] leading-[1.18] font-semibold tracking-[-0.03em]")}>
            {c.next.signoff}
          </p>
          <div className={cn(s.rise, "flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4")} style={d(200)}>
            <Button asChild size="xl" className="relative w-full overflow-hidden rounded-full sm:w-auto">
              <a href={`mailto:${c.next.email}?subject=${encodeURIComponent("Tar Heel website proposal")}`}>
                <span
                  aria-hidden="true"
                  data-loop
                  className={cn(s.ctaSheen, "pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] print:hidden")}
                  style={{ background: "linear-gradient(90deg, transparent, oklch(1 0 0 / 70%), transparent)" }}
                />
                <span className="relative">{c.next.cta}</span>
                <ArrowUpRight aria-hidden="true" className="relative size-4" />
              </a>
            </Button>
            <a
              href={`mailto:${c.next.email}`}
              className="inline-flex min-h-11 items-center justify-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {c.next.email}
            </a>
          </div>
        </InView>
      </div>
    </section>
  )
}
