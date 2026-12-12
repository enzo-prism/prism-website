import type { CSSProperties } from 'react'
import Link from '@/components/intent-link'
import { ArrowRight } from 'lucide-react'

import { PrismLogo } from '@/components/prism/prism-logo'
import TrackedLink from '@/components/tracked-link'
import WaitlistIntakeMonth from '@/components/waitlist/WaitlistIntakeMonth'
import { CAPACITY_MESSAGE, WAITLIST_CTA } from '@/lib/waitlist'
import { PRISM_PRODUCTS } from '@/lib/products'

type FooterItem = {
  href: string
  label: string
  external?: boolean
}

type FooterColumn = {
  heading: string
  links: FooterItem[]
}

const footerColumns: FooterColumn[] = [
  {
    heading: 'Services',
    links: [
      { label: 'Website Design', href: '/website-design' },
      { label: 'Content', href: '/content' },
      { label: 'Ads', href: '/ads' },
      { label: 'AEO', href: '/aeo' },
      { label: 'All services', href: '/services' },
    ],
  },
  {
    heading: 'Products',
    links: [
      { label: 'Prism Grow', href: '/app' },
      ...PRISM_PRODUCTS.map((product) => ({
        label: product.name,
        href: product.href,
        external: true,
      })),
    ],
  },
  {
    heading: 'Proof',
    links: [
      { label: 'Work', href: '/case-studies' },
      { label: 'Wall of Love', href: '/wall-of-love' },
      { label: 'Patient testimonial program', href: '/proof' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'How we work', href: '/about' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Blog', href: '/blog' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Refer a friend ($100)', href: '/refer' },
    ],
  },
]

type SocialLink = {
  id: string
  label: string
  href: string
  icon: string
}

const socialLinks: SocialLink[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/the_design_prism/',
    icon: '/icons/social-instagram.svg',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    href: 'https://www.youtube.com/@the_design_prism',
    icon: '/icons/social-youtube.svg',
  },
  {
    id: 'twitter_x',
    label: 'X',
    href: 'https://x.com/NosisTheGod',
    icon: '/icons/social-twitter_x.svg',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    href: 'https://www.tiktok.com/@the_design_prism',
    icon: '/icons/social-tiktok.svg',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/web-prism',
    icon: '/icons/social-linkedin.svg',
  },
]

const legalLinks: FooterItem[] = [
  { label: 'privacy', href: '/privacy-policy' },
  { label: 'terms', href: '/terms-of-service' },
  {
    label: 'support@design-prism.com',
    href: 'mailto:support@design-prism.com',
  },
]

// Shared visible-focus ring.
const focusRing =
  'focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50'

type FooterProps = {
  variant?: 'default' | 'home'
  /** Hide the waitlist card on routes that are already the waitlist. */
  showWaitlistCta?: boolean
}

export default function Footer({
  variant: _variant = 'default',
  showWaitlistCta = true,
}: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer
      // Phones: clear the bottom action bar (components/prism/mobile-action-bar.tsx).
      className="relative isolate overflow-hidden border-t border-white/[0.07] bg-background [html[data-action-bar=on]_&]:pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:[html[data-action-bar=on]_&]:pb-0"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[420px] bg-[radial-gradient(60%_70%_at_50%_100%,oklch(0.66_0.16_258/14%),transparent_70%)]"
      />
      <div className="prism-container pt-16 sm:pt-20">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-20">
          <div className="flex flex-col gap-6">
            <Link
              href="/"
              aria-label="Prism home"
              className={`-m-1 w-fit rounded-xl p-1 ${focusRing}`}
            >
              <PrismLogo />
            </Link>
            <p className="text-eyebrow text-subtle">impossible is temporary</p>
            <p className="max-w-sm text-pretty text-[15px] leading-7 text-muted-foreground">
              Website design, content, ads, and AEO that help customers find
              and choose your business.
            </p>
            {showWaitlistCta ? (
              <div className="rounded-2xl border border-white/[0.08] bg-card/60 p-5">
                <p className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground">
                  <span
                    className="prism-live-dot mt-[7px]"
                    aria-hidden="true"
                  />
                  <span>
                    {CAPACITY_MESSAGE.headline} {CAPACITY_MESSAGE.intakeLead}{' '}
                    <WaitlistIntakeMonth />.
                  </span>
                </p>
                <TrackedLink
                  href={WAITLIST_CTA.href}
                  label={WAITLIST_CTA.label}
                  location="footer"
                  className={`group/cta mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 ${focusRing}`}
                >
                  {WAITLIST_CTA.label}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5"
                  />
                </TrackedLink>
              </div>
            ) : null}
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4"
          >
            {footerColumns.map((column) => (
              <div key={column.heading} className="flex flex-col gap-3">
                <p className="text-eyebrow text-subtle">{column.heading}</p>
                <ul className="flex flex-col">
                  {column.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        className="prism-footer-link"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-white/[0.07] pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 text-subtle sm:flex-row sm:items-center sm:gap-5">
            <p className="font-mono text-xs">Prism © 2023-{currentYear}.</p>
            <span
              aria-hidden="true"
              className="hidden h-3 w-px bg-white/15 sm:block"
            />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {legalLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  className={`inline-flex min-h-10 items-center rounded-sm text-[13px] text-subtle transition-colors hover:text-foreground ${focusRing}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="-ml-2.5 flex flex-wrap items-center gap-1 md:-mr-2.5 md:ml-0">
            {socialLinks.map((social) => (
              <Link
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Prism on ${social.label}`}
                className="prism-footer-social"
              >
                <span
                  aria-hidden="true"
                  className="prism-logo-mask size-[17px]"
                  style={{ '--logo-mask': `url("${social.icon}")` } as CSSProperties}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Oversized wordmark that sinks below the fold of the page. */}
      <div
        aria-hidden="true"
        className="relative mt-6 select-none overflow-hidden"
      >
        <p className="mx-auto -mb-[0.14em] text-center text-[clamp(6rem,27vw,24rem)] font-semibold leading-[0.8] tracking-[-0.075em] text-white/[0.1] [mask-image:linear-gradient(to_bottom,black_35%,transparent_92%)]">
          prism
        </p>
      </div>
    </footer>
  )
}
