import type { CSSProperties, ReactNode } from "react"
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  Code2,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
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
import { Reveal } from "@/components/prism/reveal"
import { Eyebrow, Section } from "@/components/prism/section"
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
} from "@/lib/proposals/tarheel-public"

import { TarheelLocationPicker } from "./tarheel-location-picker"
import { TarheelPrintButton } from "./tarheel-print-button"
import styles from "./tarheel-proposal.module.css"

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

/** Bento layout: which deliverables get the wide cards. */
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

/**
 * The unlocked proposal. Server component, rendered only when the page has
 * verified the signed session cookie. Prism's dark canvas carries the
 * proposal; the concept previews inside it use Tar Heel's own navy and
 * steel blue, so leadership sees their brand, elevated, not a new theme.
 */
export function TarheelProposal() {
  const build = Object.fromEntries(c.build.items.map((item) => [item.icon, item.text])) as Record<
    DeliverableIcon,
    string
  >

  return (
    <div className={cn(styles.root, "relative isolate overflow-x-clip")}>
      <ProposalHeader />

      <main>
        <Hero />
        <Glance />
        <Heard />
        <Noticed />

        <Section aria-labelledby="proposal-build">
          <SectionIntro label={c.build.label} id="proposal-build">
            Everything on your list, designed to be seen, not read.
          </SectionIntro>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {ORDER.map((key, index) => (
              <Reveal
                as="li"
                key={key}
                delay={(index % 3) * 70}
                className={cn("keep flex", SPAN[key])}
              >
                <BuildCard icon={key} title={TITLES[key]} text={bodyOf(key, build[key])}>
                  <BuildVisual icon={key} />
                </BuildCard>
              </Reveal>
            ))}
          </ul>
        </Section>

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
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-background/75 backdrop-blur-xl print:static print:bg-transparent">
      <div className="prism-container flex h-14 items-center gap-3">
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
    </header>
  )
}

function ProposalFooter() {
  return (
    <footer className="border-t border-white/[0.07] py-10">
      <div className="prism-container flex flex-col gap-4 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
        <PrismLogo />
        <p>Prepared for Tar Heel Periodontics and Implant Dentistry · December 2026</p>
      </div>
    </footer>
  )
}

function SectionIntro({
  label,
  id,
  children,
  className,
}: {
  label: string
  id: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <Eyebrow>{label}</Eyebrow>
      <h2 id={id} className="mt-5 text-balance text-title">
        {children}
      </h2>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section aria-labelledby="proposal-hero" className="relative pt-16 pb-20 sm:pt-24 sm:pb-28">
      {/* Navy glow: the one place Tar Heel's colour touches Prism's canvas. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[46rem] opacity-70 print:hidden"
        style={{
          background: `radial-gradient(60% 55% at 50% 0%, ${brand.navy}cc 0%, ${brand.navy}33 45%, transparent 75%)`,
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-40 print:hidden" />

      <div className="prism-container">
        <div className="prism-rise">
          <Eyebrow>{c.hero.eyebrow}</Eyebrow>
        </div>
        <h1
          id="proposal-hero"
          className="prism-rise mt-7 max-w-5xl text-balance text-display"
          style={{ animationDelay: "60ms" }}
        >
          {c.hero.headline}
        </h1>
        <p
          className="prism-rise mt-7 max-w-2xl text-pretty text-lead text-muted-foreground"
          style={{ animationDelay: "120ms" }}
        >
          {c.hero.subhead}
        </p>
        <p className="prism-rise mt-8 font-mono text-[12px] text-subtle" style={{ animationDelay: "180ms" }}>
          {c.hero.meta}
        </p>

        <figure className="prism-rise keep mt-14 sm:mt-20" style={{ animationDelay: "240ms" }}>
          <ConceptFrame url="tarheelperio.com">
            <div className="grid lg:grid-cols-[1fr_1.05fr]">
              <ConceptHomepageBand />
              <div className="border-t border-[#0E3664]/10 bg-[#fff] p-5 sm:p-7 lg:border-t-0 lg:border-l">
                <TarheelLocationPicker />
              </div>
            </div>
          </ConceptFrame>
          <figcaption className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-subtle">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase">
              <Sparkles aria-hidden="true" className="size-3" />
              Concept preview
            </span>
            <span>
              Your real offices, in your own colors. Try the picker. The final design comes in week 2.
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

/** Light browser window for the concept previews (Tar Heel's site is light). */
function ConceptFrame({ url, children, className }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-white/10 bg-[#fff] shadow-[0_40px_120px_-40px_oklch(0_0_0/90%),0_0_0_1px_oklch(1_0_0/4%)]",
        className,
      )}
    >
      <div className="flex h-9 items-center gap-1.5 border-b border-[#0E3664]/10 bg-[#F2F5F8] px-4" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[#0E3664]/15" />
        <span className="size-2.5 rounded-full bg-[#0E3664]/15" />
        <span className="size-2.5 rounded-full bg-[#0E3664]/15" />
        <span className="mx-auto flex items-center gap-1.5 rounded-md bg-[#fff] px-3 py-0.5 font-mono text-[11px] text-[#164063]/70">
          <Lock className="size-2.5" />
          {url}
        </span>
      </div>
      {children}
    </div>
  )
}

function ConceptHomepageBand() {
  return (
    <div
      aria-hidden="true"
      className="relative flex min-h-[19rem] flex-col justify-between overflow-hidden p-6 text-white sm:p-8"
      style={{
        background: `linear-gradient(155deg, ${brand.navy} 0%, #0A2A4E 55%, #123F66 100%)`,
      }}
    >
      <div
        className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full opacity-40 blur-3xl"
        style={{ backgroundColor: brand.steel }}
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
      </div>
      <div className="relative mt-10">
        <p className="text-[11px] tracking-[0.16em] text-white/60 uppercase">
          Seven offices across the Triangle
        </p>
        <p className="mt-3 max-w-sm text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
          Your Health. Your Life. Our Passion.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-[12px] font-medium">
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
    <Section aria-labelledby="proposal-glance" className="pt-4 sm:pt-6">
      <Reveal>
        <SectionIntro label={c.glance.label} id="proposal-glance">
          {c.glance.headline}
        </SectionIntro>
      </Reveal>
      <dl className="keep mt-10 grid overflow-hidden rounded-3xl border border-border bg-card sm:grid-cols-2 lg:grid-cols-4">
        {c.glance.items.map((item, index) => (
          <Reveal
            key={item.term}
            delay={index * 70}
            className={cn(
              "p-6 sm:p-8",
              index > 0 && "border-t border-border sm:border-t-0",
              index % 2 === 1 && "sm:border-l",
              index >= 2 && "sm:border-t lg:border-t-0",
              index === 2 && "lg:border-l",
            )}
          >
            <dt className="text-eyebrow text-subtle">{item.term}</dt>
            <dd className="mt-5">
              <span className="block whitespace-nowrap text-[clamp(1.9rem,1.5rem+1.3vw,2.6rem)] leading-none font-semibold tracking-[-0.045em]">
                {item.value}
              </span>
              <span className="mt-3 block text-pretty text-sm text-muted-foreground">{item.detail}</span>
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  )
}

function Heard() {
  return (
    <Section aria-labelledby="proposal-heard">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <SectionIntro label={c.heard.label} id="proposal-heard">
            Your brief, as we heard it.
          </SectionIntro>
          <p className="mt-6 max-w-sm text-pretty text-muted-foreground">
            From our call with Melissa on December 11.
          </p>
        </Reveal>
        <ol className="border-t border-border">
          {c.heard.items.map((item, index) => (
            <Reveal
              as="li"
              key={item}
              delay={40}
              className="grid grid-cols-[3rem_1fr] gap-4 border-b border-border py-6 sm:py-7"
            >
              <span className="pt-1 font-mono text-[12px] text-subtle tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="text-pretty text-lead text-foreground/90">{item}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  )
}

function Noticed() {
  return (
    <Section aria-labelledby="proposal-noticed">
      <Reveal>
        <SectionIntro label={c.noticed.label} id="proposal-noticed">
          {c.noticed.headline}
        </SectionIntro>
      </Reveal>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {c.noticed.items.map((item, index) => (
          <Reveal
            as="li"
            key={item.where}
            delay={index * 70}
            className="keep rounded-2xl border border-border bg-card p-6 sm:p-7"
          >
            <p className="flex items-center justify-between gap-3">
              <span className="text-eyebrow text-subtle">{item.where}</span>
              <span className="font-mono text-[10px] text-subtle">tarheelperio.com</span>
            </p>
            <p className="mt-5 text-pretty text-foreground/90">{item.text}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}

/* ------------------------------------------------------------------ */
/* What we'll build                                                    */
/* ------------------------------------------------------------------ */

function BuildCard({
  icon,
  title,
  text,
  children,
}: {
  icon: DeliverableIcon
  title: string
  text: string
  children: ReactNode
}) {
  const Icon = ICONS[icon]
  return (
    <SpotlightCard className="flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card">
      <div className="relative min-h-44 flex-1 border-b border-border bg-[#F4F7FA] p-5 print:min-h-0" aria-hidden="true">
        {children}
      </div>
      <div className="p-6">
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
  return <span className={cn("block h-2 rounded-full", styles.skeleton, className)} style={style} />
}

function BuildVisual({ icon }: { icon: DeliverableIcon }) {
  switch (icon) {
    case "locations":
      return <OfficeMap />
    case "doctors":
      return (
        <ul className="grid gap-2">
          {TARHEEL_DOCTORS.slice(0, 4).map((doctor, index) => (
            <li key={doctor.name} className="flex items-center gap-3 rounded-xl bg-[#fff] p-2.5 shadow-[0_1px_2px_rgb(14_54_100/8%)]">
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
              <Bar className="ml-auto w-12 shrink-0" />
            </li>
          ))}
          <li className="pl-1 text-[11px] font-medium" style={{ color: brand.ink }}>
            + {TARHEEL_DOCTORS.length - 4} more doctors
          </li>
        </ul>
      )
    case "insurance":
      return (
        <div className="flex h-full flex-col justify-center gap-3">
          <p className="text-[12px] font-semibold" style={{ color: brand.navy }}>
            In-network with your plan
          </p>
          <Marquee duration={26} gap="0.5rem">
            {[72, 96, 64, 88, 80, 104, 68].map((width, index) => (
              <span
                key={index}
                className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#fff] px-3 shadow-[0_1px_2px_rgb(14_54_100/8%)]"
              >
                <ShieldCheck className="size-4" style={{ color: brand.steel }} />
                <Bar style={{ width }} />
              </span>
            ))}
          </Marquee>
          <Marquee duration={32} gap="0.5rem" reverse>
            {[88, 64, 100, 76, 92, 60, 84].map((width, index) => (
              <span
                key={index}
                className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#fff] px-3 shadow-[0_1px_2px_rgb(14_54_100/8%)]"
              >
                <ShieldCheck className="size-4" style={{ color: brand.navy }} />
                <Bar style={{ width }} />
              </span>
            ))}
          </Marquee>
          <p className="text-[11px]" style={{ color: brand.ink, opacity: 0.7 }}>
            Your plan logos, scrolling. We add every one at kickoff.
          </p>
        </div>
      )
    case "search":
      return (
        <div className="flex h-full flex-col gap-3">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 text-[12px] text-white" style={{ backgroundColor: brand.navy }}>
            Where can I get dental implants near Cary, NC?
          </div>
          <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-[#fff] p-3.5 shadow-[0_1px_2px_rgb(14_54_100/8%)]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: brand.steel }}>
              <Sparkles className="size-3" />
              AI answer
            </p>
            <p className="mt-2 text-[12px] leading-snug" style={{ color: brand.ink }}>
              <span className="font-semibold" style={{ color: brand.navy }}>
                Tar Heel Periodontics and Implant Dentistry
              </span>{" "}
              has a Cary office at 3100 NC Hwy 55 and six more across the Triangle.
            </p>
            <div className="mt-2.5 grid gap-1.5">
              <Bar className="w-11/12" />
              <Bar className="w-2/3" />
            </div>
            <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#F2F5F8] px-2 py-0.5 font-mono text-[10px]" style={{ color: brand.ink }}>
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
              className="flex items-center gap-2 rounded-xl bg-[#fff] p-2.5 text-[12px] font-medium shadow-[0_1px_2px_rgb(14_54_100/8%)]"
              style={{ color: brand.navy }}
            >
              <span
                className="size-5 shrink-0 rounded-md"
                style={{
                  background: `linear-gradient(135deg, ${index % 2 ? brand.steel : brand.navy}, ${index % 2 ? "#9CC0CF" : brand.steel})`,
                }}
              />
              {name}
            </li>
          ))}
        </ul>
      )
    case "education":
      return (
        <div className="rounded-2xl bg-[#fff] p-4 shadow-[0_1px_2px_rgb(14_54_100/8%)]">
          <p className="text-[10px] font-semibold tracking-[0.14em] uppercase" style={{ color: brand.steel }}>
            CE course · Referring doctors
          </p>
          <Bar className="mt-3 h-3 w-4/5" />
          <Bar className="mt-2 w-1/2" />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-[11px]" style={{ color: brand.ink }}>
              <CalendarCheck className="size-3.5" />
              <Bar className="w-14" />
            </span>
            <span className="inline-flex h-8 items-center rounded-full px-3.5 text-[12px] font-medium text-white" style={{ backgroundColor: brand.navy }}>
              Register
            </span>
          </div>
        </div>
      )
    case "scheduling":
      return (
        <div className="grid h-full place-items-center">
          <span
            className="relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12px] font-medium text-white shadow-[0_10px_30px_-10px_rgb(89_152_172/80%)]"
            style={{ backgroundColor: brand.steel }}
          >
            <CalendarCheck className="size-4" />
            Book a visit
          </span>
        </div>
      )
    case "mobile":
      return (
        <div className="grid h-full place-items-center">
          <div className="h-36 w-20 overflow-hidden rounded-[14px] border-[3px] border-[#0E3664] bg-[#fff]">
            <div className="h-12" style={{ background: `linear-gradient(155deg, ${brand.navy}, #123F66)` }} />
            <div className="grid gap-1.5 p-2">
              <Bar className="h-1.5 w-full" />
              <Bar className="h-1.5 w-2/3" />
              <span className="mt-1 block h-4 rounded-full" style={{ backgroundColor: brand.steel }} />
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
  { city: "Wake Forest", x: 288, y: 26, anchor: "end" as const, dx: -9, dy: 4 },
  { city: "Raleigh", x: 252, y: 55, anchor: "start" as const, dx: 9, dy: 4 },
  { city: "Durham", x: 130, y: 52, anchor: "end" as const, dx: -9, dy: 4 },
  { city: "Cary", x: 149, y: 83, anchor: "start" as const, dx: 9, dy: 4 },
  { city: "Pittsboro", x: 40, y: 121, anchor: "start" as const, dx: 9, dy: 4 },
  { city: "Garner", x: 239, y: 125, anchor: "start" as const, dx: 9, dy: 4 },
  { city: "Fuquay-Varina", x: 179, y: 177, anchor: "start" as const, dx: 9, dy: 4 },
]

function OfficeMap() {
  return (
    <div className="flex h-full flex-col">
      <p className="text-[12px] font-semibold" style={{ color: brand.navy }}>
        Seven offices, one site
      </p>
      <svg viewBox="0 0 340 200" className="mt-2 h-auto w-full max-w-xl self-center" role="presentation">
        <defs>
          <radialGradient id="th-map-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={brand.steel} stopOpacity="0.35" />
            <stop offset="100%" stopColor={brand.steel} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Light connective web between offices. */}
        <g stroke={brand.navy} strokeOpacity="0.14" strokeWidth="1" fill="none">
          <polyline points={MAP_POINTS.map((p) => `${p.x},${p.y}`).join(" ")} strokeDasharray="3 4" />
          <line x1="130" y1="52" x2="252" y2="55" />
          <line x1="149" y1="83" x2="239" y2="125" />
        </g>
        {MAP_POINTS.map((point) => (
          <g key={point.city}>
            <circle cx={point.x} cy={point.y} r="18" fill="url(#th-map-glow)" />
            <circle cx={point.x} cy={point.y} r="5.5" fill={brand.navy} stroke="#fff" strokeWidth="2" />
            <text
              x={point.x + point.dx}
              y={point.y + point.dy}
              textAnchor={point.anchor}
              fontSize="11"
              fontWeight="600"
              fill={brand.ink}
            >
              {point.city}
            </text>
          </g>
        ))}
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
    <Section aria-labelledby="proposal-own">
      <Reveal>
        <SpotlightCard beam className="keep relative overflow-hidden rounded-[2rem] border border-border bg-card p-8 sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -right-40 size-[28rem] rounded-full opacity-50 blur-3xl print:hidden"
            style={{ backgroundColor: brand.navy }}
          />
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <Eyebrow>{c.own.label}</Eyebrow>
              <h2 id="proposal-own" className="mt-5 text-balance text-display">
                {c.own.headline}
              </h2>
              <p className="mt-6 max-w-xl text-pretty text-lead text-muted-foreground">{c.own.body}</p>
            </div>
            <ul className="grid gap-3">
              {deeds.map(({ icon: Icon, name }) => (
                <li
                  key={name}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-background/60 px-5 py-4"
                >
                  <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
                  <span className="text-[17px] font-medium tracking-tight">{name}</span>
                  <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] text-live">
                    <Check aria-hidden="true" className="size-4" />
                    Yours
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </SpotlightCard>
      </Reveal>
    </Section>
  )
}

function Timeline() {
  return (
    <Section aria-labelledby="proposal-timeline">
      <Reveal>
        <SectionIntro label={c.timeline.label} id="proposal-timeline">
          {c.timeline.headline}
        </SectionIntro>
      </Reveal>
      <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
        {/* The track: a spectrum line that runs kickoff to launch. */}
        <span
          aria-hidden="true"
          className="absolute top-[7px] right-0 left-0 hidden h-px md:block"
          style={{ background: "linear-gradient(90deg, oklch(1 0 0 / 8%), var(--spectrum-blue) 45%, var(--spectrum-green))" }}
        />
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-[7px] w-px md:hidden"
          style={{ background: "linear-gradient(180deg, oklch(1 0 0 / 8%), var(--spectrum-blue) 45%, var(--spectrum-green))" }}
        />
        {c.timeline.steps.map((step, index) => {
          const last = index === c.timeline.steps.length - 1
          return (
            <Reveal as="li" key={step.week} delay={index * 90} className="keep relative pl-9 md:pl-0">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0 left-0 grid size-[15px] place-items-center rounded-full border bg-background",
                  last ? "border-live" : "border-white/30",
                )}
              >
                <span className={cn("size-[5px] rounded-full", last ? "bg-live" : "bg-white/60")} />
              </span>
              <p className="font-mono text-[12px] tracking-[0.14em] text-subtle uppercase md:mt-8">{step.week}</p>
              <p className="mt-2 text-heading">{step.name}</p>
              <p className="mt-3 max-w-xs text-pretty text-sm text-muted-foreground">{step.text}</p>
            </Reveal>
          )
        })}
      </ol>
      <p className="mt-12 text-sm text-subtle">{c.timeline.note}</p>
    </Section>
  )
}

function Investment() {
  const [amount, unit] = splitPrice(c.investment.price)
  return (
    <Section aria-labelledby="proposal-investment">
      <Reveal>
        <SectionIntro label={c.investment.label} id="proposal-investment">
          One plan, one monthly price.
        </SectionIntro>
      </Reveal>
      <Reveal className="mt-10">
        <SpotlightCard beam className="keep grid overflow-hidden rounded-[2rem] border border-border bg-card lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col justify-between gap-10 border-b border-border p-8 sm:p-10 lg:border-r lg:border-b-0">
            <div>
              <p className="text-eyebrow text-subtle">{c.investment.plan}</p>
              <p className="mt-6 flex items-baseline gap-3">
                <span className="text-[clamp(3.5rem,2.6rem+4vw,6rem)] leading-none font-semibold tracking-[-0.06em]">
                  {amount}
                </span>
                <span className="text-lead text-muted-foreground">{unit}</span>
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">
                <span className="prism-live-dot" aria-hidden="true" />
                {c.investment.line}
              </p>
            </div>
            <p className="max-w-sm text-pretty text-sm text-subtle-foreground">{c.investment.footnote}</p>
          </div>
          <div className="p-8 sm:p-10">
            <p className="text-eyebrow text-subtle">Included</p>
            <ul className="mt-6 grid gap-4">
              {c.investment.includes.map((item) => (
                <li key={item} className="flex gap-3.5 text-pretty text-foreground/90">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/[0.08] print:bg-transparent">
                    <Check aria-hidden="true" className="size-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </SpotlightCard>
      </Reveal>
    </Section>
  )
}

/** "$1,000 per month" → ["$1,000", "per month"]. */
function splitPrice(price: string): [string, string] {
  const space = price.indexOf(" ")
  return space > 0 ? [price.slice(0, space), price.slice(space + 1)] : [price, ""]
}

/* ------------------------------------------------------------------ */
/* Why Prism, next steps                                               */
/* ------------------------------------------------------------------ */

function Why() {
  return (
    <Section aria-labelledby="proposal-why">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <Reveal>
            <SectionIntro label={c.why.label} id="proposal-why">
              A partner, not a vendor.
            </SectionIntro>
          </Reveal>
          <ul className="mt-10 grid gap-3">
            {c.why.items.map((item, index) => (
              <Reveal
                as="li"
                key={item.text}
                delay={index * 70}
                className="flex gap-4 rounded-2xl border border-border bg-card p-5 text-pretty text-muted-foreground"
              >
                <span className="font-mono text-[12px] text-subtle tabular-nums">0{index + 1}</span>
                <span>
                  {item.lead ? <span className="text-foreground">{item.lead}: </span> : null}
                  {item.text}
                </span>
              </Reveal>
            ))}
          </ul>
        </div>
        <Reveal as="figure" className="keep">
          <BrowserFrame
            src="/case-studies/coast-periodontics-and-laser-surgery-home-desktop.jpg"
            alt="The Coast Periodontics and Laser Surgery homepage, designed and built by Prism"
            url="coastperiodontics.com"
            sizes="(min-width: 1024px) 45vw, 90vw"
          />
          <figcaption className="mt-4 text-[13px] text-subtle">
            Coast Periodontics and Laser Surgery, San Luis Obispo. The Prism site whose footer may have brought you here.
          </figcaption>
        </Reveal>
      </div>
    </Section>
  )
}

const NEXT_DATES = [
  { month: "Dec", day: "21" },
  { month: "Dec", day: "29" },
  { month: "Days", day: "30" },
]

function Next() {
  return (
    <Section aria-labelledby="proposal-next" className="pb-28 sm:pb-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[34rem] opacity-60 print:hidden"
        style={{ background: `radial-gradient(55% 60% at 50% 100%, ${brand.navy}aa 0%, transparent 75%)` }}
      />
      <Reveal>
        <SectionIntro label={c.next.label} id="proposal-next">
          Three steps from here to live.
        </SectionIntro>
      </Reveal>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {c.next.steps.map((step, index) => (
          <Reveal as="li" key={step} delay={index * 80} className="keep flex gap-5 rounded-2xl border border-border bg-card p-6">
            <span
              aria-hidden="true"
              className="flex size-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-background"
            >
              <span className="w-full bg-white/[0.06] py-0.5 text-center font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                {NEXT_DATES[index]?.month}
              </span>
              <span className="flex-1 pt-1 text-[22px] leading-none font-semibold tracking-tight">
                {NEXT_DATES[index]?.day}
              </span>
            </span>
            <p className="self-center text-pretty text-foreground/90">{step}</p>
          </Reveal>
        ))}
      </ol>

      <Reveal className="mt-16 flex flex-col items-start gap-8 border-t border-border pt-12 lg:flex-row lg:items-end lg:justify-between">
        <p className="max-w-2xl text-pretty text-[clamp(1.5rem,1.2rem+1.3vw,2.25rem)] leading-[1.15] font-semibold tracking-[-0.03em]">
          {c.next.signoff}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button asChild size="xl" className="rounded-full">
            <a href={`mailto:${c.next.email}?subject=${encodeURIComponent("Tar Heel website proposal")}`}>
              {c.next.cta}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </Button>
          <a
            href={`mailto:${c.next.email}`}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {c.next.email}
          </a>
        </div>
      </Reveal>
    </Section>
  )
}
