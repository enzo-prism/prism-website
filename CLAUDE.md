# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **Canonical reference**
> README.md + AGENTS.md define the authoritative rules for this repo. Treat this file as supplemental; if anything conflicts, follow those files and update this doc.

## Project Overview

Next.js 16 App Router marketing website for Prism's business growth systems. **Prism is waitlist-only (since 2026-09-14): every public sales CTA and lead form is the waitlist at `/waitlist` (`lib/waitlist.ts`, `components/forms/WaitlistForm.tsx`, `components/prism/waitlist-status.tsx`). Booking a call is not a public action; the old intake, get-started, apply, contact, free-analysis, and book-a-shoot routes 308-redirect to the waitlist and their code is deleted.** The site runs on the **Prism Daylight System** (2026-12-21 redesign; see `DESIGN.md`): light by default, with a site-wide lights-off mode (`components/light/*`), stock shadcn primitives in `components/ui/*` and the marketing kit in `components/prism/*`. The brand tagline "impossible is temporary." is the founder motto and footer line; the homepage h1 reads "turn attention into growth." Since the 2026-11-25 design overhaul the homepage runs one idea per screen: hero (one primary button plus a "See the work" text link), client logos, the attention film (`HomeAttention`, a scroll-run WebGL story from crowd to eye to prism to growth), four featured stories as a sticky deck (Exquisite Dentistry, Olympic Bootworks, Practice Transitions Institute, Mach 1), numbers, the four services as glass objects that turn (`HomeServices`, `GlassArt`, "four services. one job."), client notes, how we work, how to get in, FAQ, and the close (`docs/pages-overview.md`). Motion uses the `--ease-*` / `--dur-*` tokens in `app/globals.css` (no animation library), and each service has one spectrum band (`PRISM_SERVICE_BANDS` in `lib/services.ts`). The header shows Work (`/case-studies`), a Services dropdown (Website Design, Content, Ads, AEO: Prism's four services, plus "All services"), Wall of Love, How we work (`/about`), and Pricing (`NAV_ITEMS` + `NAV_SERVICE_ITEMS` in `lib/constants.ts`), with a "Tell us about your business" pill beside the menu from `md`; phones get logo, lights switch and menu in the header and a bottom action bar (`components/prism/mobile-action-bar.tsx`). Every waitlist CTA uses that one label (`WAITLIST_CTA`). Products (Midas, zRead from `lib/products.ts`) live in the footer and the `/about` `#products` section. The iPhone app, **Prism Grow** (named Prism until version 1.5, 2026-11-13), has its own page at `/app` (2026-11-08), linked first in the footer's Products column; its App Store button is the page's primary action and the page still closes on the waitlist. The website assistant, homepage guide, and floating launcher were removed on 2026-10-09. `/pricing` compares four offers, one per service (Website Design, Content, Ads, AEO), modeled in `lib/pricing-model.ts`, with no public prices and waitlist CTAs. Website Design (`/website-design`, renamed from Websites on 2026-10-19; `/websites` 308s there, internal id still `website`) is the website service. AEO (answer engine optimization, `/aeo`) joined on 2026-10-18; `/ai`, the deleted `/ai-seo-services`, and other AI search aliases 308 to `/aeo`. Dental OS and Prism Infinity were retired on 2026-10-12 (`/dental-os` redirects to `/dental-website`, `/prism-infinity` to `/content`); dental remains a specialty and proof cluster. Supporting surfaces include SEO/AI search, reviews, ads, tracking, photography, proof, the social link hubs (/tiktok /ig /youtube), and the $100 referral program at /refer. The site is synced with v0.dev and deployed on Vercel through GitHub Actions.

## Essential Commands

```bash
# Development
pnpm dev              # Start dev server (port 3000)
pnpm build            # Production build
pnpm lint             # ESLint
pnpm typecheck        # TypeScript checking
pnpm test             # Jest test suite

# Single test
pnpm test -- __tests__/path/to/test.ts
pnpm test -- --testNamePattern="pattern"

# Diagnostics
pnpm diagnose:images  # Image system check
pnpm verify:deploy    # Pre-deployment validation
pnpm seo:inventory     # Render route metadata inventory
pnpm seo:lint          # Validate SEO/search-surface rules
pnpm verify:pricing-consistency
pnpm audit:ga4         # Check the live GA4 config (enhanced measurement, key events, tag destinations)

# Case study assets
node scripts/capture-case-study-screenshots.mjs [slug ...]  # Playwright capture of <slug>-home-{desktop,mobile}.jpg

# Git sync (v0.dev/Cursor/Claude coordination)
pnpm git:status       # Check sync health
pnpm git:cleanup      # Clean stale branches
```

## Architecture

### Data Flow
1. **Rendering**: Server Components (default) → Client hydration → Interactive features
2. **Content**: MDX files (`/content/blog/`) → gray-matter → next-mdx-remote → Dynamic imports
3. **Forms**: Formspree + `useFormValidation` hook → Client-side fetch → Thank-you routes
4. **Images**: Custom Image component → Next.js optimization → Retry logic → Fallbacks

### Server vs Client Components
- Server Components by default (no "use client" directive)
- Client Components only for interactivity (onClick, useState, useEffect)
- Form submissions use client-side fetch inside Client Components
- Dynamic imports for heavy client components

### Key Files
| Purpose | Location |
|---------|----------|
| Project map | `docs/project-overview.md` |
| Analytics + conversions | `docs/analytics.md`, `utils/analytics.ts`, `lib/lead-values.ts` |
| Search visibility | `lib/seo/search-visibility.ts` |
| Agent-readable copies | `lib/seo/markdown-routes.ts` + `app/api/markdown` (`/<path>.md`, `Accept: text/markdown`), `lib/llms-full.ts` (`/llms-full.txt`), `public/llms.txt`, `public/ai-data.json` |
| Canonical pricing | `lib/pricing-model.ts` |
| Waitlist funnel | `lib/waitlist.ts`, `components/forms/WaitlistForm.tsx`, `app/waitlist/page.tsx` |
| Design system | `DESIGN.md`, `components/ui/*` (shadcn), `components/prism/*` (marketing kit), `app/globals.css` (tokens and utilities) |
| Homepage | `app/client-page.tsx`, `components/home/*`, copy + numbers in `components/home/homepage-content.ts`, client logos in `lib/client-logos.ts` |
| Header navigation | `lib/constants.ts` `NAV_ITEMS` + `NAV_SERVICE_ITEMS`, `components/navbar.tsx` |
| Service / Product catalogs | `lib/services.ts`, `lib/products.ts` |
| iPhone app page (Prism Grow) | `app/app/*`, `components/prism-app/*` (`AppHeroStage` 3D hero phone, `AppDemo` tabbed phone, `AppBento` month at a glance, `AppReleases` timeline, `AppScreens` HTML screens drawn from the 1.5 demo; `AppTilt`/`AppArm`/`motion.ts` motion islands), motion in `components/prism-app/app-page.module.css`, copy + App Store facts in `lib/prism-app.ts`, demo captures, QR code and share image in `public/prism-app/` |
| Image guidance | `docs/image-best-practices.md`, `docs/image-configuration.md` |
| Case study template | `components/case-study-minimal.tsx`, `components/case-studies/*`, `lib/case-study-data.ts` |
| MDX processing | `/lib/mdx.tsx` |
| Image utilities | `/utils/image-utils.ts` |
| Form validation hook | `/hooks/use-form-validation.ts` |
| MDX mock for tests | `__mocks__/mdxremote.js` |

## Critical Patterns

**TypeScript**
- Path alias: `@/*` maps to project root
- Strict mode - avoid `any` types
- Use type imports: `import type { ... }`

**Components**
- Use existing UI components from `/components/ui` (stock shadcn) and the marketing kit in `/components/prism`; never reintroduce the retired pixel styling, Pixelish icons, or ASCII heroes
- UI copy follows the `prism-writing` skill (`prism-brand` pack): lowercase headlines ending with a period, no em dashes, no hype words, no guarantees
- Use `next/image` for simple route-local images and `CoreImage` for shared marketing surfaces that need fallback/analytics behavior
- Mobile components in `/components/mobile/`
- GPU-accelerated animations only (transform, opacity)

**Documentation**
- Update existing `/docs/*.md` files when changing flows
- Do not create new top-level docs without approval

## Environment Variables

All env vars are optional with sensible fallbacks; none are strictly required for local dev. `NEXT_PUBLIC_BASE_URL` (canonical host for metadata/OG/RSS) is the most impactful. The authoritative reference — Formspree form endpoints, Instagram/TikTok tokens, and deploy-check URLs — lives in `.env.example` and [`docs/environment-setup.md`](docs/environment-setup.md). Copy `.env.example` to `.env.local` and fill only what your workflow touches.

## Quick Debugging

| Issue | Solution |
|-------|----------|
| Module not found | `pnpm install` |
| Type errors | `pnpm typecheck` |
| Image failures | `pnpm diagnose:images` |
| Test failures | Check `__mocks__/mdxremote.js` |
| Git sync issues | `pnpm git:status` |
