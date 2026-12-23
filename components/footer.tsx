import type { CSSProperties } from 'react'
import Link from '@/components/intent-link'

import { PrismIcon } from '@/components/light/icons'
import { LightSwitch } from '@/components/light/light-switch'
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
      data-night=""
      className="dark relative isolate overflow-hidden bg-background [html[data-action-bar=on]_&]:pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:[html[data-action-bar=on]_&]:pb-0"
    >
      <div className="prism-container pt-12 sm:pt-20">
        <div className="grid gap-10 sm:gap-14 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-20">
          <div className="flex flex-col gap-6">
            <Link
              href="/"
              aria-label="Prism home"
              className={`-m-1 w-fit rounded-xl p-1 ${focusRing}`}
            >
              <PrismLogo />
            </Link>
            <p className="max-w-sm text-pretty text-[15px] leading-7 text-muted-foreground">
              Website design, content, ads, and AEO that help customers find
              and choose your business.
            </p>
            {showWaitlistCta ? (
              // Phones: the closing band sits right above and the action bar
              // right below, so the footer does not ask a third time.
              <div className="max-md:hidden">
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
                  className="ray-link group/cta mt-3 inline-flex min-h-11 items-center gap-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {WAITLIST_CTA.label}
                  <PrismIcon
                    name="arrow"
                    className="size-5 transition-transform duration-(--dur-ui) group-hover/cta:translate-x-1"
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

        <div className="mt-10 flex flex-col gap-4 border-t sm:mt-16 sm:gap-6 border-white/[0.07] pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 text-subtle sm:flex-row sm:items-center sm:gap-5">
            <p className="text-[13px]">
              Prism © 2023-{currentYear}. Impossible is temporary.
            </p>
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

          <div className="-ml-2.5 flex flex-wrap items-center gap-1 lg:-mr-2.5 lg:ml-0">
            <span className="mr-2 max-[374px]:basis-full">
              <LightSwitch labelled className="text-muted-foreground" />
            </span>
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
        <p className="mx-auto -mb-[0.14em] text-center text-[clamp(6rem,27vw,24rem)] font-semibold leading-[0.8] tracking-[-0.075em] text-white/[0.09] [font-stretch:var(--display-width)] [mask-image:linear-gradient(to_bottom,black_35%,transparent_92%)]">
          prism
        </p>
      </div>
    </footer>
  )
}
