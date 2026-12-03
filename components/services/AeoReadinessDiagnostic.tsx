'use client'

import { useId, useState } from 'react'
import { ArrowRight, CheckCircle2, Circle, RotateCcw } from 'lucide-react'

import { Eyebrow, Section, SectionHeader } from '@/components/prism/section'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { AEO_WAITLIST_CTA } from '@/lib/pricing-model'
import { cn } from '@/lib/utils'

type DiagnosticCheck = {
  id: string
  category: 'Access' | 'Structure' | 'Proof' | 'Measurement'
  label: string
  detail: string
  priorityFix: string
}

const DIAGNOSTIC_CHECKS: readonly DiagnosticCheck[] = [
  {
    id: 'crawler-access',
    category: 'Access',
    label: 'AI search crawlers are allowed in robots.txt and not blocked by firewall challenges',
    detail: 'OAI-SearchBot, PerplexityBot, Claude-SearchBot, and Googlebot can fetch public HTML pages cleanly.',
    priorityFix: 'Verify robots.txt and edge firewall rules so verified search crawlers receive HTTP 200 HTML without bot-challenge loops.',
  },
  {
    id: 'ssr-html',
    category: 'Access',
    label: 'Core service descriptions, pricing context, and FAQs render in initial server HTML',
    detail: 'Key buyer answers appear without requiring JavaScript execution or clicking hidden drawers.',
    priorityFix: 'Move primary service explanations, buyer FAQs, and comparison tables into visible server-rendered HTML.',
  },
  {
    id: 'entity-schema',
    category: 'Structure',
    label: 'Organization, Service, and Founder Person JSON-LD use unified IDs and sameAs profiles',
    detail: 'Structured data disambiguates your business name, location, services, and official social or directory profiles.',
    priorityFix: 'Unify Organization, Service, and Person JSON-LD around consistent canonical @id values and official sameAs links.',
  },
  {
    id: 'answer-first',
    category: 'Structure',
    label: 'Each main service page opens with a plain-language 40 to 60 word buyer answer',
    detail: 'Pages clearly state who you serve, what is included, how engagements work, and realistic limits.',
    priorityFix: 'Add concise, standalone direct answers under question-style headings on your top commercial pages.',
  },
  {
    id: 'consistent-listings',
    category: 'Proof',
    label: 'Business name, services, hours, and reviews match across Google, Apple Maps, Yelp, and directories',
    detail: 'Answer engines cross-check third-party listings and review sentiment before recommending local providers.',
    priorityFix: 'Audit and align your Google Business Profile, Apple Business Connect, Yelp, and industry directory listings.',
  },
  {
    id: 'dated-proof',
    category: 'Proof',
    label: 'Case studies include dated metrics, named data sources, and clear before-and-after scope',
    detail: 'Verifiable, attributed proof gives AI assistants concrete evidence to cite instead of vague slogans.',
    priorityFix: 'Upgrade your top 3 to 5 case studies with dated baselines, source attribution, and specific work delivered.',
  },
  {
    id: 'prompt-checks',
    category: 'Measurement',
    label: 'You track a fixed monthly list of buyer prompts across ChatGPT, Perplexity, and Google AI',
    detail: 'Dated logs record whether your brand is mentioned, which URL is cited, and what competitors appear.',
    priorityFix: 'Establish a repeatable 15 to 20 prompt benchmark across your core services and target cities.',
  },
  {
    id: 'lead-attribution',
    category: 'Measurement',
    label: 'Website analytics separate AI assistant referrals from organic search and tie them to inquiries',
    detail: 'Tracked forms and call logs show whether answer-engine visits turn into real conversations.',
    priorityFix: 'Connect clean conversion tracking and first-touch referrer persistence so AI-assisted visits reconcile with real inquiries.',
  },
] as const

export function AeoReadinessDiagnostic() {
  const headingId = useId()
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const reset = () => setChecked({})

  const score = DIAGNOSTIC_CHECKS.filter((item) => checked[item.id]).length
  const total = DIAGNOSTIC_CHECKS.length
  const missing = DIAGNOSTIC_CHECKS.filter((item) => !checked[item.id])
  const topFix = missing[0]

  const readinessLabel =
    score === total
      ? 'Strong technical and proof foundation'
      : score >= 6
        ? 'Solid base, focus on off-site proof and monitoring'
        : score >= 3
          ? 'Partial readiness with clear gaps to close first'
          : 'Early stage: start with crawl access, SSR answers, and listings'

  return (
    <Section
      id="aeo-readiness-check"
      aria-labelledby={headingId}
      className="py-12 sm:py-16"
    >
      <div className="spectrum-rule overflow-hidden rounded-[2rem] border border-white/[0.08] bg-card p-6 sm:p-10 lg:p-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
          <div>
            <SectionHeader
              id={headingId}
              eyebrow="Self-check"
              title="check your site’s AI search readiness."
              description="Mark what your website and listings already have in place to see the highest-leverage AEO gap to fix first."
              titleClassName="max-w-[18ch]"
            />

            <ul className="mt-8 space-y-2.5" role="list">
              {DIAGNOSTIC_CHECKS.map((item) => {
                const isChecked = Boolean(checked[item.id])
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => toggle(item.id)}
                      className={cn(
                        'flex w-full items-start gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-colors duration-(--dur-ui) ease-(--ease-out) focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50',
                        isChecked
                          ? 'border-white/20 bg-white/[0.06]'
                          : 'border-white/[0.08] bg-background/50 hover:border-white/[0.15] hover:bg-white/[0.03]',
                      )}
                    >
                      {isChecked ? (
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 size-5 shrink-0 text-foreground"
                        />
                      ) : (
                        <Circle
                          aria-hidden="true"
                          className="mt-0.5 size-5 shrink-0 text-subtle"
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                            {item.category}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[14px] font-medium leading-5 text-foreground sm:text-[15px]">
                          {item.label}
                        </span>
                        <span className="mt-1 block text-[13px] leading-5 text-muted-foreground">
                          {item.detail}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <aside className="rounded-2xl border border-white/[0.08] bg-background/70 p-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between gap-3">
              <Eyebrow>Readiness score</Eyebrow>
              {score > 0 ? (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] text-subtle transition-colors hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <RotateCcw aria-hidden="true" className="size-3" />
                  Reset
                </button>
              ) : null}
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span
                data-testid="aeo-diagnostic-score"
                className="text-5xl font-semibold tracking-[-0.04em] tabular-nums text-foreground"
              >
                {score}
              </span>
              <span className="font-mono text-sm text-subtle">/ {total}</span>
            </div>

            <div
              aria-hidden="true"
              className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.08]"
            >
              <div
                className="h-full rounded-full bg-spectrum transition-[width] duration-(--dur-ui) ease-(--ease-out)"
                style={{ width: `${Math.round((score / total) * 100)}%` }}
              />
            </div>

            <p className="mt-4 text-sm font-medium text-foreground">
              {readinessLabel}
            </p>

            {topFix ? (
              <div className="mt-5 rounded-xl border border-white/[0.08] bg-card/70 p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                  Suggested first fix ({topFix.category})
                </p>
                <p className="mt-2 text-pretty text-[13px] leading-6 text-muted-foreground">
                  {topFix.priorityFix}
                </p>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-white/[0.08] bg-card/70 p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                  Next step
                </p>
                <p className="mt-2 text-pretty text-[13px] leading-6 text-muted-foreground">
                  Your core technical and proof foundation is covered. Focus on expanding original research, verified client reviews, and monthly multi-engine prompt tracking.
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3">
              <WaitlistButton
                location="aeo readiness diagnostic"
                href={AEO_WAITLIST_CTA.href}
                size="lg"
                className="w-full justify-center"
              />
              <a
                href="/blog/smb-website-traffic-benchmark-2026"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Read the 19-site SMB traffic benchmark
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </a>
            </div>

            <p className="mt-4 text-[11px] leading-5 text-subtle">
              Diagnostic self-assessment only. AI answer inclusion depends on query, market, third-party consensus, and engine behavior.
            </p>
          </aside>
        </div>
      </div>
    </Section>
  )
}

export default AeoReadinessDiagnostic
