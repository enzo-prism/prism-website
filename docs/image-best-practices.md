# Image Best Practices

Use this guide when adding, replacing, or debugging images on the Prism site.

## Default policy

- Prefer `next/image` for straightforward route-local imagery.
- Use `CoreImage` (`components/core-image.tsx`) when a shared marketing surface needs fallback handling, placeholder behavior, or analytics on image failures.
- Do not use raw `<img>` unless the use case genuinely cannot work with `next/image` or an existing wrapper.
- Do not start broad wrapper migrations from old docs. See `docs/migration-guide.md` first.

## Required basics

Every meaningful image needs:

- descriptive `alt` text, or an empty alt only when the image is purely decorative
- stable `width`/`height`, `fill` with a constrained parent, or an explicit aspect ratio
- a `sizes` prop for responsive images that are not fixed-size icons
- `priority` only for true above-the-fold/LCP imagery
- a fallback or graceful empty state when the image is remote and important to the page

## Current component choices

### `next/image`

Use this for page-specific screenshots, client site visuals, route-local photos, icons, and decorative media when the source is stable.

```tsx
import Image from "next/image"

<Image
  src="/example.jpg"
  alt="Dental practice website screenshot"
  width={1200}
  height={800}
  sizes="(max-width: 768px) 100vw, 50vw"
/>
```

### `CoreImage`

Use this for reusable marketing components that benefit from built-in fallback and analytics behavior.

```tsx
import CoreImage from "@/components/core-image"

<CoreImage
  src="/prism-logo.jpeg"
  alt="Prism logo"
  width={40}
  height={40}
  fallbackSrc="/prism-logo.jpeg"
  trackingId="navbar_logo"
  priority
/>
```

## Remote images

Remote hosts must be listed in `next.config.mjs`. The current supported hosts are documented in `docs/image-configuration.md`.

Do not add a new remote host just to avoid moving a durable asset into the repo or Cloudinary. Prefer stable, inspectable media sources for important proof, screenshots, and hero content.

## Case study screenshots

- Each case study renders through `components/case-study-minimal.tsx`, which expects a desktop browser screenshot at `public/case-studies/<slug>-home-desktop.jpg` and an overlapping mobile screenshot at `public/case-studies/<slug>-home-mobile.jpg`.
- `getDesktopShot` / `getMobileShot` in `components/case-studies/work-index.ts` check for these files with `existsSync` at render time. Without a desktop shot the hero renders text-only; without a mobile shot it drops the overlapping phone. Do not commit broken placeholder JPEGs to satisfy the check.
- Generate (or refresh) these assets with `node scripts/capture-case-study-screenshots.mjs [slug ...]`. The script uses Playwright + headless Chromium to capture 1440×900 desktop and 390×844 mobile JPEGs from the `websiteUrl` field of each entry in `lib/case-study-data.ts`. Existing files are skipped unless you pass `--force` (use `--mobile-only` to refresh just the mobile frame). Mobile captures dismiss consent sheets, hide chat widgets, and scroll sparse heroes so the branded top of the page fills the card crop.
- The frames (`BrowserFrame` in `components/prism/browser-frame.tsx`, intrinsic 2880×1800, and `components/case-studies/PhoneFrame.tsx`, `aspect-[390/844]`) reserve their proportions, so screenshots at those sizes render without layout shift. The same desktop captures feed the homepage `#work` wall and the case-study tabs; the mobile captures feed the `/case-studies` hub rail.
- Desktop captures must be 2880×1800 (the script's 2x scale). The template shows them up to 1152 CSS px wide, so a 1440 px file looks soft on retina screens. `__tests__/design/image-resolution.test.ts` guards this and the homepage light frames.
- Any raster needs at least twice its largest CSS width in real pixels, and `sizes` must describe the box it fills. `deviceSizes` goes up to 2560 for full-width captures. 828 and 1200 match current phones at 3x.
- If a client's domain changes, update `websiteUrl` in `lib/case-study-data.ts`, delete the stale JPEGs from `public/case-studies/`, and re-run the script for just that slug.

## Layout safety

- Keep cards, hero media, sliders, and screenshot frames stable with `aspect-ratio`, explicit dimensions, or fixed grid tracks.
- Avoid image-driven layout shifts on mobile. If an image loads after text, the surrounding section should not jump.
- For carousels, keep item dimensions consistent so slide controls and progress indicators do not move.
- For dark Prism pages, confirm the image still reads against black backgrounds and does not become a muddy low-contrast block.

## Verification

For image-heavy changes, run the narrowest useful checks:

- `pnpm typecheck`
- the nearest route/component test
- local browser check at desktop and mobile widths
- `pnpm build` when `next.config.mjs`, remote hosts, or production image behavior changed

Use `pnpm diagnose:images` only when debugging systemic image issues; many ordinary content changes do not need a full image audit.
