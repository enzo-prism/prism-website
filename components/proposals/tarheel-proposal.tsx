import type { CSSProperties } from "react"
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock,
  CodeXml,
  FileText,
  GraduationCap,
  Handshake,
  KeyRound,
  MapPin,
  PenTool,
  SearchCheck,
  ShieldCheck,
  Smartphone,
  Smile,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

import { Marquee } from "@/components/prism/marquee"
import { PrismLogo } from "@/components/prism/prism-logo"
import { Button } from "@/components/ui/button"
import {
  TARHEEL_CONTENT as c,
  type DeliverableIcon,
} from "@/lib/proposals/tarheel-content"
import { cn } from "@/lib/utils"

const ICONS: Record<DeliverableIcon, LucideIcon> = {
  locations: MapPin,
  doctors: Stethoscope,
  insurance: ShieldCheck,
  services: Smile,
  education: GraduationCap,
  scheduling: CalendarCheck,
  search: SearchCheck,
  mobile: Smartphone,
}

const WHY_ICONS: LucideIcon[] = [PenTool, Sparkles, Handshake]

const OFFICES = [
  "Raleigh",
  "Wake Forest",
  "Cary",
  "Durham",
  "Garner",
  "Pittsboro",
  "Fuquay-Varina",
]

const CARD =
  "rounded-2xl border border-border bg-card shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)]"
const PANEL =
  "rounded-3xl border border-border bg-card shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)]"

/** Typeset straight apostrophes as curly, without changing any words. */
const curly = (text: string) =>
  text.replace(/'/g, "\u2019").replace(/Tar Heel/g, "Tar\u00a0Heel")

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-12 shrink-0 place-items-center rounded-[12px] border border-border bg-spectrum-blue/12">
      <Icon aria-hidden="true" strokeWidth={1.5} className="size-6 text-spectrum-blue" />
    </span>
  )
}

function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="text-balance font-semibold tracking-[-0.04em]">
      {children}
    </h2>
  )
}

/** Splits "Title: body" at the first colon. Item 8 has no colon. */
function splitDeliverable(text: string) {
  const at = text.indexOf(": ")
  if (at === -1) return { title: text, body: null }
  return { title: text.slice(0, at), body: text.slice(at + 2) }
}

// Schematic office constellation. Offsets from Raleigh in px at 10px per mile
// (desktop) and 7px per mile (mobile). Decorative only.
const DOTS = [
  { name: "Raleigh", x: 0, y: 0, label: "right" },
  { name: "Cary", x: -79, y: -7, label: "above" },
  { name: "Garner", x: 17, y: 48, label: "right" },
  { name: "Wake Forest", x: 73, y: -139, label: "left" },
  { name: "Durham", x: -147, y: -146, label: "above" },
  { name: "Fuquay-Varina", x: -90, y: 139, label: "below" },
  { name: "Pittsboro", x: -304, y: 41, label: "above" },
] as const

function Constellation({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative mx-auto h-[280px] w-full max-w-[350px] lg:h-[380px] lg:max-w-[420px]", className)}
    >
      {DOTS.map((dot) => (
        <div
          key={dot.name}
          className="absolute left-[var(--mx)] top-[var(--my)] lg:left-[var(--dx)] lg:top-[var(--dy)]"
          style={
            {
              "--mx": `calc(80% + ${dot.x * 0.62}px)`,
              "--my": `calc(50% + ${dot.y * 0.62}px)`,
              "--dx": `calc(80% + ${dot.x}px)`,
              "--dy": `calc(50% + ${dot.y}px)`,
            } as CSSProperties
          }
        >
          <span className="absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-spectrum-blue/12" />
          <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-spectrum-blue" />
          <span
            className={cn(
              "absolute whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-subtle lg:tracking-[0.18em] lg:tracking-[0.18em]",
              dot.label === "right" && "left-5 top-1/2 -translate-y-1/2",
              dot.label === "left" && "right-5 top-1/2 -translate-y-1/2",
              (dot.label as string) === "above" && "bottom-4 left-1/2 -translate-x-1/2",
              dot.label === "below" && "left-1/2 top-4 -translate-x-1/2",
            )}
          >
            {dot.name}
          </span>
        </div>
      ))}
    </div>
  )
}

/**
 * The unlocked proposal, styled to the Designer spec
 * (/workspace/tarheel-proposal/design/direction.md). Server component,
 * rendered only after the signed session cookie verifies. Copy is verbatim.
 */
export function TarheelProposal() {
  return (
    <>
      <header className="border-b border-border">
        <div className="prism-container flex h-16 items-center">
          <PrismLogo />
        </div>
      </header>

      <main>
        {/* Hero */}
        <section
          aria-labelledby="proposal-hero"
          className="relative overflow-hidden pb-20 pt-16 lg:pb-24 lg:pt-32"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[-10%] top-[-120px] h-[420px] w-[760px] rounded-full bg-spectrum-blue/12 blur-[140px]"
          />
          <div className="prism-container relative grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_420px]">
            <div>
              <p className="inline-flex items-start gap-2.5 text-eyebrow text-subtle">
                <span aria-hidden="true" className="mt-[0.5em] h-px w-5 shrink-0 bg-white/25" />
                {curly(c.hero.eyebrow)}
              </p>
              <h1
                id="proposal-hero"
                className="mt-5 max-w-[760px] text-balance text-title lg:mt-6"
              >
                {c.hero.headline}
              </h1>
              <p className="mt-6 max-w-[640px] text-pretty text-lead text-muted-foreground lg:mt-8">
                {c.hero.subhead}
              </p>
              <p className="mt-8 text-sm text-subtle lg:mt-12">{curly(c.hero.meta)}</p>
            </div>
            <Constellation />
          </div>
        </section>

        {/* What we heard */}
        <section aria-labelledby="proposal-heard" className="py-20 lg:py-24">
          <div className="prism-container grid gap-6 md:grid-cols-[minmax(0,384px)_minmax(0,1fr)] md:gap-12">
            <SectionTitle id="proposal-heard">{c.heard.label}</SectionTitle>
            <ol className="border-b border-border">
              {c.heard.items.map((item, index) => (
                <li
                  key={item}
                  className="flex gap-4 border-t border-border py-5 md:gap-6 md:py-6"
                >
                  <span className="w-6 shrink-0 pt-1.5 font-mono text-[11px] tracking-[0.18em] text-subtle md:w-10">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-pretty text-lead text-foreground">{curly(item)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What we'll build */}
        <section aria-labelledby="proposal-build" className="py-20 lg:py-24">
          <div className="prism-container">
            <SectionTitle id="proposal-build">{curly(c.build.label)}</SectionTitle>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-4">
              {c.build.items.map((item, index) => {
                const { title, body } = splitDeliverable(item.text)
                return (
                  <li
                    key={item.icon}
                    className={cn(
                      CARD,
                      "flex min-w-0 flex-col gap-4 p-6 transition-[transform,border-color] duration-(--dur-ui) ease-(--ease-out) hover:-translate-y-0.5 hover:border-white/20 lg:gap-6 lg:p-8",
                      index === 0 && "sm:col-span-2",
                    )}
                  >
                    <IconTile icon={ICONS[item.icon]} />
                    <div>
                      <h3 className="font-semibold tracking-[-0.02em]">{title}</h3>
                      {body ? (
                        <p className="mt-2 text-pretty text-[15px] leading-[1.6] text-muted-foreground">
                          {curly(body.charAt(0).toUpperCase() + body.slice(1))}
                        </p>
                      ) : null}
                    </div>
                    {item.icon === "locations" ? (
                      <ul aria-hidden="true" className="flex flex-wrap gap-2">
                        {OFFICES.map((office) => (
                          <li
                            key={office}
                            className="inline-flex h-9 items-center rounded-full border border-white/[0.08] bg-white/[0.02] px-4 text-sm text-muted-foreground"
                          >
                            {office}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {item.icon === "insurance" ? (
                      <Marquee
                        aria-hidden="true"
                        duration={28}
                        gap="0.5rem"
                        className="mt-auto"
                      >
                        {[56, 72, 48, 80, 60, 68].map((width, i) => (
                          <span
                            key={i}
                            className="flex h-8 shrink-0 items-center rounded-full border border-white/[0.08] bg-white/[0.02] px-4"
                          >
                            <span
                              className="block h-1.5 rounded-full bg-white/15"
                              style={{ width }}
                            />
                          </span>
                        ))}
                      </Marquee>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        {/* You own everything */}
        <section aria-labelledby="proposal-own" className="py-20 lg:py-24">
          <div className="prism-container">
            <div className={cn(PANEL, "grid gap-8 px-6 py-8 lg:grid-cols-[480px_minmax(0,1fr)] lg:gap-12 lg:p-16")}>
              <div>
                <IconTile icon={KeyRound} />
                <h2 id="proposal-own" className="mt-6 text-balance text-title">
                  You own it.
                  <br />
                  All of it.
                </h2>
              </div>
              <div className="flex flex-col justify-end gap-8 lg:gap-10">
                <p className="text-pretty text-lead text-muted-foreground">{curly(c.own.body)}</p>
                <ul className="flex flex-wrap gap-2">
                  {[
                    { icon: PenTool, label: "Design" },
                    { icon: FileText, label: "Content" },
                    { icon: CodeXml, label: "Code" },
                  ].map(({ icon: Icon, label }) => (
                    <li
                      key={label}
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 text-[15px] text-muted-foreground"
                    >
                      <Icon aria-hidden="true" strokeWidth={1.5} className="size-5 text-spectrum-blue" />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section aria-labelledby="proposal-timeline" className="py-20 lg:py-24">
          <div className="prism-container">
            <h2 id="proposal-timeline" className="max-w-[760px] text-balance text-title">
              <span className="md:hidden">
                Fully live within
                <br />
                30 days.
              </span>
              <span className="hidden md:inline">{c.timeline.headline}</span>
            </h2>
            <ol className="mt-12 grid gap-8 md:grid-cols-4 md:gap-0 lg:mt-16">
              {c.timeline.steps.map((step, index) => {
                const last = index === c.timeline.steps.length - 1
                return (
                  <li key={step.week} className="relative flex gap-5 md:block md:pr-8">
                    <div className="relative flex w-4 shrink-0 justify-center md:h-9 md:w-auto md:items-center md:justify-start">
                      <span
                        className={cn(
                          "relative z-10 mt-1 size-4 shrink-0 rounded-full md:mt-0",
                          last
                            ? "bg-spectrum-blue"
                            : "border-[1.5px] border-spectrum-blue bg-background",
                        )}
                      />
                      {!last ? (
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 top-6 h-[calc(100%+2rem)] w-px -translate-x-1/2 bg-spectrum-blue/40 md:left-4 md:top-1/2 md:h-px md:w-[calc(100%-1rem)] md:translate-x-0 md:-translate-y-1/2"
                        />
                      ) : null}
                    </div>
                    <div className="md:mt-5">
                      <p className="text-eyebrow text-spectrum-blue">{step.week}</p>
                      <h3 className="mt-3 font-semibold tracking-[-0.02em]">{step.name}</h3>
                      <p className="mt-2 text-pretty text-[15px] leading-[1.6] text-muted-foreground">
                        {step.text}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
            <p className="mt-10 flex items-start gap-2 text-sm text-subtle lg:mt-12">
              <Clock aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-4 shrink-0" />
              {c.timeline.note}
            </p>
          </div>
        </section>

        {/* Investment */}
        <section aria-labelledby="proposal-investment" className="py-20 lg:py-24">
          <div className="prism-container grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,600px)] lg:justify-between lg:gap-12">
            <div>
              <SectionTitle id="proposal-investment">{c.investment.label}</SectionTitle>
              <p className="mt-6 hidden text-pretty text-lead text-muted-foreground lg:block">
                {c.investment.footnote}
              </p>
            </div>
            <div className={cn(PANEL, "flex flex-col gap-6 px-6 py-8 lg:gap-8 lg:p-12")}>
              <span className="inline-flex h-7 w-fit items-center rounded-full border border-white/[0.08] bg-white/[0.02] px-3 text-sm text-muted-foreground">
                {c.investment.plan}
              </span>
              <div>
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-[64px] font-semibold leading-[0.98] tracking-[-0.05em] lg:text-[104px] lg:leading-[0.94] lg:tracking-[-0.055em]">$1,000</span>
                  <span className="text-lead text-muted-foreground">per month</span>
                </p>
                <p className="mt-3 text-foreground">{c.investment.line}</p>
              </div>
              <hr className="border-border" />
              <ul className="space-y-4">
                {c.investment.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-foreground md:items-center">
                    <Check aria-hidden="true" strokeWidth={2} className="mt-1 size-5 shrink-0 text-spectrum-blue md:mt-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button asChild size="xl" className="w-full !text-base">
                <a href={`mailto:${c.next.email}`}>
                  {c.next.cta}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
              </Button>
            </div>
            <p className="text-pretty text-[15px] leading-[1.6] text-muted-foreground lg:hidden">
              {c.investment.footnote}
            </p>
          </div>
        </section>

        {/* Why Prism */}
        <section aria-labelledby="proposal-why" className="py-20 lg:py-24">
          <div className="prism-container">
            <SectionTitle id="proposal-why">{c.why.label}</SectionTitle>
            <ul className="mt-8 grid gap-8 md:grid-cols-3 lg:mt-10 lg:gap-12">
              {c.why.items.map((item, index) => (
                <li key={item.text} className="border-t border-border pt-6 lg:pt-8">
                  <IconTile icon={WHY_ICONS[index]} />
                  <p className="mt-6 text-pretty text-lead text-foreground">
                    {item.lead ? `${item.lead}: ` : null}
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Next steps */}
        <section aria-labelledby="proposal-next" className="py-20 lg:py-24">
          <div className="prism-container">
            <SectionTitle id="proposal-next">{c.next.label}</SectionTitle>
            <ol className="mt-8 grid gap-6 md:grid-cols-3 lg:mt-10 lg:gap-12">
              {c.next.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-5 md:block">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-white/[0.02] text-[15px] text-spectrum-blue">
                    {index + 1}
                  </span>
                  <p className="text-pretty text-lead text-foreground md:mt-6">{curly(step)}</p>
                </li>
              ))}
            </ol>
            <Button asChild size="xl" className="mt-8 w-full !text-base sm:w-auto lg:mt-10">
              <a href={`mailto:${c.next.email}`}>
                {c.next.cta} ({c.next.email})
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </Button>
          </div>
        </section>

        {/* Closing */}
        <section className="relative overflow-hidden pb-20 pt-16 lg:py-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[760px] max-w-[140vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-spectrum-blue/10 blur-[140px]"
          />
          <p className="prism-container relative mx-auto max-w-[860px] text-balance text-center font-semibold tracking-[-0.04em]"
             style={{ fontSize: "var(--prism-type-h2)", lineHeight: 1.1 }}>
            {curly(c.next.signoff)}
          </p>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="prism-container flex items-center py-10">
          <PrismLogo />
        </div>
      </footer>
    </>
  )
}
