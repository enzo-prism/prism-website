import {
  CalendarCheck,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Smartphone,
  Smile,
  Search,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

import { Eyebrow, Section } from "@/components/prism/section"
import { Button } from "@/components/ui/button"
import {
  TARHEEL_CONTENT as c,
  type DeliverableIcon,
} from "@/lib/proposals/tarheel-content"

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

/**
 * The unlocked proposal. Server component, rendered only when the page has
 * verified the signed session cookie. Structure and site defaults only; the
 * final visual design follows the Designer spec.
 */
export function TarheelProposal() {
  return (
    <main>
      <Section className="pt-28 sm:pt-32" aria-labelledby="proposal-hero">
        <Eyebrow>{c.hero.eyebrow}</Eyebrow>
        <h1 id="proposal-hero" className="mt-6 max-w-4xl text-balance text-display">
          {c.hero.headline}
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-lead text-muted-foreground">
          {c.hero.subhead}
        </p>
        <p className="mt-8 text-eyebrow text-subtle">{c.hero.meta}</p>
      </Section>

      <Section aria-labelledby="proposal-heard">
        <Eyebrow>{c.heard.label}</Eyebrow>
        <h2 id="proposal-heard" className="sr-only">
          {c.heard.label}
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {c.heard.items.map((item) => (
            <li
              key={item}
              className="rounded-2xl border border-border bg-card p-6 text-pretty text-muted-foreground"
            >
              {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section aria-labelledby="proposal-build">
        <Eyebrow>{c.build.label}</Eyebrow>
        <h2 id="proposal-build" className="sr-only">
          {c.build.label}
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.build.items.map((item) => {
            const Icon = ICONS[item.icon]
            return (
              <li
                key={item.icon}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <Icon aria-hidden="true" className="size-6 text-foreground" />
                <p className="mt-4 text-pretty text-sm text-muted-foreground">
                  {item.text}
                </p>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section aria-labelledby="proposal-own">
        <Eyebrow>{c.own.label}</Eyebrow>
        <h2 id="proposal-own" className="mt-6 text-balance text-title">
          {c.own.headline}
        </h2>
        <p className="mt-6 max-w-2xl text-pretty text-lead text-muted-foreground">
          {c.own.body}
        </p>
      </Section>

      <Section aria-labelledby="proposal-timeline">
        <Eyebrow>{c.timeline.label}</Eyebrow>
        <h2 id="proposal-timeline" className="mt-6 text-balance text-title">
          {c.timeline.headline}
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {c.timeline.steps.map((step) => (
            <li
              key={step.week}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <p className="text-eyebrow text-subtle">{step.week}</p>
              <p className="mt-3 text-heading">{step.name}</p>
              <p className="mt-3 text-pretty text-sm text-muted-foreground">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-subtle-foreground">{c.timeline.note}</p>
      </Section>

      <Section aria-labelledby="proposal-investment">
        <Eyebrow>{c.investment.label}</Eyebrow>
        <h2 id="proposal-investment" className="sr-only">
          {c.investment.label}
        </h2>
        <div className="mt-8 max-w-2xl rounded-3xl border border-border bg-card p-8 sm:p-10">
          <p className="text-eyebrow text-subtle">{c.investment.plan}</p>
          <p className="mt-4 text-title">{c.investment.price}</p>
          <p className="mt-2 text-muted-foreground">{c.investment.line}</p>
          <ul className="mt-8 space-y-3">
            {c.investment.includes.map((item) => (
              <li key={item} className="flex gap-3 text-muted-foreground">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-white/40" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-pretty text-sm text-subtle-foreground">
            {c.investment.footnote}
          </p>
        </div>
      </Section>

      <Section aria-labelledby="proposal-why">
        <Eyebrow>{c.why.label}</Eyebrow>
        <h2 id="proposal-why" className="sr-only">
          {c.why.label}
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {c.why.items.map((item) => (
            <li
              key={item.text}
              className="rounded-2xl border border-border bg-card p-6 text-pretty text-muted-foreground"
            >
              {item.lead ? (
                <span className="text-foreground">{item.lead}: </span>
              ) : null}
              {item.text}
            </li>
          ))}
        </ul>
      </Section>

      <Section aria-labelledby="proposal-next">
        <Eyebrow>{c.next.label}</Eyebrow>
        <h2 id="proposal-next" className="sr-only">
          {c.next.label}
        </h2>
        <ol className="mt-8 max-w-2xl list-decimal space-y-3 pl-6 text-lead text-muted-foreground marker:text-subtle">
          {c.next.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button asChild size="lg">
            <a href={`mailto:${c.next.email}`}>{c.next.cta}</a>
          </Button>
          <a
            href={`mailto:${c.next.email}`}
            className="text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            {c.next.email}
          </a>
        </div>
        <p className="mt-10 max-w-2xl text-pretty text-lead">{c.next.signoff}</p>
      </Section>
    </main>
  )
}
