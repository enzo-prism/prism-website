---
version: alpha
name: Prism Spectrum System
description: A dark, cinematic design contract for the Prism marketing site, built on stock shadcn/ui primitives, Geist type, a near-black canvas, and the prism refraction spectrum as a rationed signature accent.
colors:
  primary: "#FAFAFA"
  canvas: "#050506"
  canvas-soft: "#0A0A0C"
  canvas-elevated: "#0D0D0F"
  surface-muted: "#171719"
  text-strong: "#FAFAFA"
  text-muted: "#A7A7AF"
  text-subtle: "#7F7F87"
  action-ink: "#0A0A0B"
  ring: "#A4A4A4"
  live: "#4BDE81"
  spectrum-red: "#F84D3E"
  spectrum-orange: "#FE8C2C"
  spectrum-yellow: "#F7CC4B"
  spectrum-green: "#61CC69"
  spectrum-blue: "#4F91F2"
  spectrum-violet: "#946AEE"
typography:
  hero:
    fontFamily: "Geist Sans"
    fontSize: 108px
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.062em"
  display:
    fontFamily: "Geist Sans"
    fontSize: 104px
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.055em"
  title:
    fontFamily: "Geist Sans"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.05em"
  heading:
    fontFamily: "Geist Sans"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Geist Sans"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.012em"
  body-md:
    fontFamily: "Geist Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.01em"
  eyebrow:
    fontFamily: "Geist Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.18em"
rounded:
  none: 0px
  sm: 8px
  md: 10px
  lg: 12px
  xl: 16px
  card: 16px
  panel: 24px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
  section: 128px
components:
  primary-button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.action-ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    padding: 24px
  outline-button:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.text-strong}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    padding: 24px
  card:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.text-strong}"
    typography: "{typography.body-md}"
    rounded: "{rounded.card}"
    padding: 24px
  panel:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.text-strong}"
    typography: "{typography.body-md}"
    rounded: "{rounded.panel}"
    padding: 40px
  eyebrow:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-subtle}"
    typography: "{typography.eyebrow}"
    rounded: "{rounded.none}"
    padding: 0px
  status-pill:
    backgroundColor: "{colors.canvas-elevated}"
    textColor: "{colors.text-muted}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    padding: 8px
---

# Prism Spectrum System

## Purpose

This is the code-facing design contract for design-prism.com. It describes the
system that ships in this repo so every route speaks one visual language.

The site has one job: make a business owner think **"these people are
excellent, and I want them on my business."** Prism is fully booked, so the
waitlist is the only sales action. Every page should build desire and end at
the waitlist, whose one button label is "Tell us about your business".

Prism should feel:

- cinematic, dark, and confident
- precise, like a well-made product (shadcn grammar, crisp hairlines)
- alive: real work in motion, live status, light moving through glass
- premium through restraint and proof, never through adjectives

The mental model is **near-black canvas + stock shadcn components + Geist
type + real client work + one rationed spectrum**.

The brand tagline is **"impossible is temporary."** It is the founder’s motto and the footer eyebrow. The homepage H1 is **"your growth team."** Every business has something that
feels out of reach; the site shows Prism making it temporary: the client's
"impossible" in each featured story, the founder's motto, and the closing
"tell us your impossible." Use the tagline as written, never paraphrased.

## Code anchors

- `app/globals.css`: tokens (`:root` and `.dark` carry the same dark values),
  Spectrum utilities (`text-hero`, `text-display`, `text-title`, `text-heading`,
  `text-lead`, `text-eyebrow`, `text-gradient`, `text-spectrum`,
  `bg-spectrum`, `spectrum-rule`, `bg-grid`, `bg-dots`, `bg-noise`,
  `mask-fade-x|y|b`, `prism-container`), the motion tokens (`--ease-*`,
  `--dur-*`, see Motion), motion classes (`prism-marquee`, `prism-live-dot`,
  `prism-beam`, `prism-spotlight`, `prism-rise`, `data-reveal`, `prism-glint`,
  and the intake pass's `prism-pass-sheen` / `prism-pass-stub`), the
  off-screen loop pause (`[data-offscreen='true']`), and the band
  view-transition rules.
- `lib/services.ts`: `PRISM_SERVICE_BANDS` and `serviceBandTransitionName`
  (see Service bands).
- `tailwind.config.cjs`: semantic colors (`background`, `card`, `muted`,
  `subtle-foreground`, `live`, `spectrum-*`), radius scale.
- `components/ui/*`: stock shadcn primitives restyled for the dark canvas.
  Use them. Do not reintroduce the retired pixel styling (square corners,
  pixel font, forced uppercase, green glow).
- `components/prism/*`: the marketing kit.
  - `Section`, `SectionHeader`, `Eyebrow` (`section.tsx`)
  - `Marquee` (CSS-only, server component)
  - `SpotlightCard` (pointer-tracked light, optional spectrum `beam`)
  - `Reveal` (scroll reveal that never hides content from crawlers or
    reduced-motion visitors)
  - `WaitlistStatus` (live dot, "Fully booked", next intake month)
  - `WaitlistButton` (the primary CTA, tracked)
  - `PrismLogo` / `PrismMark` (the official logo artwork from
    `/brand/prism-mark.png`, never redrawn)
  - `FinalCta` (the closing waitlist band on every core route)
  - `BrowserFrame` (window chrome around real client screenshots)
  - `ClientLogo` / `ClientLogoRail` (real client logos from
    `lib/client-logos.ts`, tinted through a CSS mask, sized by equal optical
    area)
  - `IntakePass` (the next intake as a perforated ticket)
  - `InlineWaitlistCta` (one line, the waitlist button, and the status pill
    where a long proof section ends)
  - `DisclosurePanel` (`disclosure-panel.tsx`: native `<details>/<summary>`
    server component, zero client JS, collapsed by default so deep SEO copy,
    matrices, and playbooks stay in SSR HTML without cluttering the human canvas)
  - `OwnerDecision` (`owner-decision.tsx`: compact visual-first action bar with
    optional faux-UI visual slot and pill links)
  - `MobileActionBar` (`mobile-action-bar.tsx`: the phone's bottom waitlist
    bar, see Mobile)
  - `BandTransition` (`band-transition.tsx`: names a service band for the
    React `<ViewTransition>` morph, see Service bands)
  - `LoopVisibility` (`loop-visibility.tsx`: mounted once in the root layout;
    marks marquees, `[data-loop]` containers and page sections
    `data-offscreen` so their animations pause off screen)
- `components/navbar.tsx`, `components/footer.tsx`: shared chrome.
- `components/home/*`: homepage sections. Larger sections keep their parts
  and CSS modules in a folder (`stories/`, `love/`).

## Color

- `background` (#050506) is the page. Surfaces step up through `card`
  (#0A0A0C) and `popover` (#0D0D0F). Hierarchy comes from 1px hairlines
  (`border-border`, white at 10%) more than from fills.
- `foreground` is near-white. `muted-foreground` carries body copy.
  `subtle-foreground` (`text-subtle`) is for metadata only.
- **The spectrum** (red, orange, yellow, green, blue, violet) is the light
  leaving the prism. It is the only brand color. Ration it:
  - the hero refraction scene
  - at most one `text-spectrum` phrase per viewport
  - `spectrum-rule` hairlines and the `prism-beam` ring on a single featured
    surface per section
  - soft blurred glows behind a hero or final CTA
  - charts (`--chart-*` map to the spectrum)
  - the four service bands (see Service bands) and one band per featured
    story
- **Colour means change.** Spectrum colour marks something that changes or
  arrives (light refracting, a progress segment filling, a band morphing into
  a hero). Structure stays neutral: `Eyebrow` ticks are a `bg-white/25`
  hairline, and feature lists (the `/app` feature rail) use neutral icons.
- `live` green is only for status (the waitlist dot).
- Never use the spectrum as a flat fill for buttons, body text, or large
  backgrounds. Buttons are white (`primary`) or outline.
- No raw hex in components. Use tokens or the utilities above. Page-scoped
  exceptions: `/chatgpt-ads` (light OpenAI-style surface, its own module).

## Typography

- Geist Sans for everything people read. Geist Mono for eyebrows, metadata,
  and small labels. Geist Pixel is retired and no longer loaded.
- Scale utilities: `text-hero` (the tagline only, homepage h1),
  `text-display` (other hero h1s), `text-title` (section h2), `text-heading`
  (card titles), `text-lead` (subheads). Display and title use
  `text-gradient` (white fading to mist) by default.
- Headlines are **lowercase** (Prism house style, see the prism-writing
  skill), short, and end with a period. Proper nouns keep their capitals.
  Body copy uses normal sentence case.
- Balance display headlines (`text-balance`), `text-pretty` for body.
- Gradient text fills (`text-gradient`, `text-spectrum`, `text-refract`,
  `prism-glint`) reserve `0.12em` of bottom paint clearance on the colored
  element itself. Geist descenders extend beyond the tight line boxes;
  parent padding and `overflow: visible` cannot extend a clipped background.
  The homepage's two block fills offset that padding with equal negative
  bottom margins to preserve the tagline's baseline rhythm. Keep the
  existing type scale and line heights.

## Layout

- `prism-container`: max width 76rem with safe-area gutters (each side clears
  its own `env(safe-area-inset-*)`, so landscape notches never cover text).
- Section rhythm: `py-20 sm:py-24` (`Section`). Hairline dividers between
  sections are optional; spacing usually does the work.
- Mix section shapes so pages feel paced: open header + grid, full-bleed
  rail (marquee), bento grid, contained panel, split. Never stack three
  identical card grids.
- Cards: `rounded-2xl`, 1px border, `bg-card`. Panels: `rounded-3xl`.
- Mobile first: 16px side gutters minimum, no horizontal scroll, tap targets
  at least 44px (the `Button` sizes grow to 44px on coarse pointers; CTA
  sizes are 44, 48 and 52px). Full-height layouts use `svh` (`min-h-svh`,
  `100svh`), never `100vh`, so the phone's browser bars never push content
  off screen. Wide tables become stacked cards below `md` instead of
  scrolling sideways (the case study index, the pricing comparison).

## Components and patterns

### Header

Sticky (fixed and transparent at the top of `/`, solid after 8px of scroll):
logo, then a shadcn `NavigationMenu` (Work, Services menu, Wall of Love,
How we work, Pricing), then the white "Tell us about your business" pill with
the live dot (from `md`). The Services menu lists exactly four services, AEO
first (AEO, Website Design, Content, Ads), with icon tiles, an "All services"
link, and the featured waitlist card. Below `md` the header is the logo and
the 44px menu button only; the waitlist moves to the bottom action bar (see
Mobile). Mobile keeps the portaled full-height panel with focus, Escape,
scroll-lock and inert handling; its four services sit in a 2x2 grid in the
same order, each tile marked with its service band instead of an icon, with
"All services" spanning a full row beneath. On case study pages the
breadcrumb row sits under the header from `md`; on phones a copy renders
after the header and scrolls away with the page.

Never put an overflow clip (`overflow-x-clip`, `overflow-hidden`) on the
header or any ancestor of the Services menu. Safari applies a one-axis
`overflow: clip` to both axes once the panel is composited, so the open menu
shows as a thin strip under the bar. The body already clips horizontal
overflow, and the breadcrumb row scrolls on its own. The menu panel zooms in
from its top edge (`origin-top`), and the featured waitlist card reads
left-aligned: when a link uses the stock `NavigationMenuLink`, override its
`items-center` and `gap-1.5` rather than inheriting them.

### Hero

The homepage keeps “your growth team.” on two lines. The headline, capacity,
subhead and actions paint immediately. The first line uses `text-gradient`
and “team.” uses a fit-content `prism-glint` with the softer peach, rose,
lavender and ice-blue reflections sampled from the glass. Scope those
color stops to the word so the four service bands keep their meaning. Below `lg` the stack is centered. From `lg` the copy is on the left
and the optical scene fills the right. The hero scale caps at 108px with
0.94 leading so the descender clears the second line.

Keep the `WaitlistButton` primary and “See the work” a text link to `#work`.
`HomeAppCard` is a quiet text link below those actions from `xl`. The optical
layer is always pointer-transparent, including its bleed. Four service links
sit below both columns (two per row below `sm`). Their bands extend on focus
and hover, then morph into the selected service hero where supported.

`HomeRefraction` pairs a preloaded, generated crystal with a separate
light field. A bundle of white strands meets the left bevel and splits
into a moving spectrum at the opposite face. The glass stays sharp and
stationary as the angle of the light responds to the pointer. Service hover
or keyboard focus gathers the spectrum into that service's band. The
44px pause control is the only interactive part of the optical scene.

The still and moving light use the same renderer in a 1600 × 1000 coordinate
system. The crystal starts at (320, 65) and spans 920 units. Keep these
proportions when changing the composition. Start with the finished WebP.
The client replaces only the light layer with a canvas, at most about 30
frames per second, capped at 1440 backing pixels wide. Render in a worker
where supported. Keep the same painter and timing on the main thread for
other browsers and show the still until the first frame. Stop drawing when
paused, outside the viewport, or in a hidden tab. Reduced motion, no JS and
unavailable canvas keep the complete still. The closing `FinalCta` uses a
lazy close-up along its bottom edge. Both glass illustrations are decorative,
separate from the official Prism mark.

`/app` uses the same `prism-glint` on its one accent word ("leads.") and
otherwise `text-gradient`, with the drawn Prism Grow phone as its hero
surface and the demo alert as its single satellite.
The service pages share `ServiceHero`, each with one soft spectrum glow:
blue for Website Design, warm for Content, green for Ads, and violet for AEO.
Its `band` prop draws a 2px line of the service's band across the top of the
hero, the landing point of the band morph.
`/website-design` also carries a drawn page anatomy: a made-up family
dental practice's site, light, in a browser window with its phone version
straddling the window's edge, and four numbered pins (headline, proof, photos,
call bar) matching a numbered list of design principles. It is marked
"Illustrative page layout", uses no client data, and the drawing is
decorative to assistive tech while the list carries the content (see Faux
product UI).

### Service bands

Each service owns one band of the spectrum, everywhere it appears
(`PRISM_SERVICE_BANDS` in `lib/services.ts`): Website Design blue, Content
orange (warm), Ads green, AEO violet. The bands mark the hero shortcuts,
the phone menu tiles, the homepage "what we do" rows (`HomeServices`, a tint
strongest at the left edge plus a 3px band), and the `ServiceHero` `band`
line on `/website-design`, `/content`, `/ads` and `/aeo`, so a colour always
means the same service. The focus choices on the waitlist use these same colors alongside native checked states. The hero shortcut and service hero share a
view-transition name (`serviceBandTransitionName`, wrapped in
`BandTransition`), and React's `<ViewTransition>` morphs one into the other on
navigation (`--dur-sheet`, `--ease-drawer`). Browsers without the API, and
reduced-motion visitors (an `animation: none` override in `globals.css`),
navigate normally.

### Mobile

Below `md` the header is logo and menu only, and the page's one action sits
under the thumb in `MobileActionBar`: a bottom bar carrying the waitlist
button and the live intake month, clear of the home indicator through the
safe-area inset (the footer pads itself to clear it). It appears once the
hero has scrolled away, and steps aside whenever another waitlist link is on
screen (the hero, an inline invitation, the closing band, the footer), on
`/waitlist*`, and while the menu is open, so a screen never shows the same
action twice. Buttons and tiles press with a short scale (`active:scale-[0.97]`
over `--dur-press`), off under reduced motion.

### Visual-first progressive disclosure

Humans scan visuals first (real client sites, looping walkthroughs, videos,
drawn faux UI, verified numbers); search engines and AI crawlers read full
structured HTML. Never cloak or omit SEO text. Instead:

- Keep visible hero subheads, section leads, and card captions to one short
  line.
- Put long reference tables, multi-card capability matrices, playbooks,
  methodology footnotes, and long-form SEO explainers (`SeoTextSection`,
  `WhyPlaybook`, `CaseStudyFacts`, deep breakdown bands) inside native
  `<details>/<summary>` (`DisclosurePanel`), collapsed by default with zero
  client JS and 100% SSR HTML preserved.
- Start FAQs (`ServiceFaq`, `DentalFaq`, `FaqList`) collapsed by default while
  keeping every answer in server-rendered HTML matching `FAQPage` JSON-LD.
- Embed visual vignettes (`SERVICE_VISUALS`) directly inside `/pricing` plan
  cards as well as `/services` cards and the homepage service rows so commercial grids lead with UI instead
  of bullet walls.

### Prism logo

The mark is the official 2024 logo: a white chevron with a magenta fringe on
its right edges and a cyan fringe at the base, on black. Every on-site mark
renders that artwork (`public/brand/prism-mark.png`, the logo file with the
black keyed to transparency) through `PrismMark`, so the colors match the
original exactly on any dark surface. The header and footer lockup
(`PrismLogo`) sets it in a black rounded tile, the way the logo square
reads, beside the "Prism" wordmark in Geist. Do not redraw, recolor, or
trace the mark; the favicons (`favicon-rounded.png`, `favicon-large.png`,
`favicon-small.png`, `favicon.ico`) are the same artwork on black, scaled so
the chevron fills about two thirds of the square.

### Client logos

Real logos only, from each client's own site or repo, stored in
`public/clients/logos/` with a manifest that records the source. Never redraw,
recolor creatively, or invent a mark. On the dark canvas every logo is one
quiet tone (`text-white/50`, brightening on hover) through `ClientLogo`'s
mask, sized by equal optical area so square seals and long wordmarks weigh
the same. Nameless marks and unreadable seals get the client name beside
them; a client without a logo shows its name. Former clients never appear.

### Featured stories

Named shortcuts jump to each project on all screens. The desktop and phone
previews link to the same case study as the text button. Give each preview
its own pause control. Bring a covered panel forward only for visible
keyboard focus, so a pointer click on Pause leaves the next panel usable.

The homepage `#work` deck: three large panels (`rounded-[2rem]`, hairline,
`bg-card`; Exquisite Dentistry, Olympic Bootworks, Mach 1) that stack as a
sticky deck on tall `lg` screens, with covered panels receding (scale and
dim, transform and opacity only), and stack as full-width cards, one per
screen, below `lg`. A link under the deck opens every live site on
`/case-studies`. Each panel pairs
a browser frame and a phone showing tall real captures that browse slowly
while on screen, a "Sells to consumers" or "Sells to businesses" chip, "The
impossible" (Prism's framing, never quote marks), the chips of what was
built, and "Now live". Each panel owns one spectrum band as a soft glow behind
its media, spread evenly across the spectrum (`storyBand`), so the three read
red, green and violet: the ends and the middle of the same light.

### Case studies

A case study H1 states the outcome, not the client: one lowercase line from
`CASE_STUDY_HEADLINES` (`lib/case-study-headlines.ts`; ends with a period, no
digits, no em dash, at most 64 characters, guarded by
`__tests__/case-study-headlines.test.ts`). The client name sits above it as
its eyebrow line inside the same H1 (`CaseStudyVisualHero` `headline` prop),
and the H1's accessible name reads "Client: headline". Numbers stay in the
verified stats band with their source, never in the H1. Below `md` the
breadcrumb scrolls with the page and the `/case-studies` index is stacked
cards.

### Flagship case studies

A flagship case study (Mach 1) keeps the shared template and adds bespoke
sections after the story through `MinimalCaseStudyPage`'s `afterStory` slot.
Its hero may play a muted screen recording of the live site
(`heroFilm`, through `HeroLoopingVideo` inside the `BrowserFrame` `media`
slot, poster = the still capture at the same viewport). Private client tools
are never shown as screenshots: they are drawn as illustrations in the
Prism system (`components/case-studies/mach-1/scenes.tsx`), each card marked
"Illustrative", with made-up labels and no client data, and a note under the
section saying so. Scenes loop only while on screen (`SceneViewport`), and
their base style is the finished frame.

### Faux product UI

Drawn interfaces (the homepage weekly update preview, the service hero
windows, the `/website-design` page anatomy, the Mach 1 tool scenes) follow
the stageshow
skill's rules for faux product UI, so they read as a real product simplified,
never as a wireframe or a template:

- **Real words on the subject only.** Count the real strings, usually three
  to seven: what the story is about (the headline, the thing acted on, the
  result). Everything around it is filler bars at varied widths. Gray bars
  never sit where the eye lands, and a gray bar never sits under a real name.
- **The product's own type.** Labels inside a drawn product are sentence
  case Geist Sans at 11px or larger. Tracked mono capitals (`text-eyebrow`)
  are for the page around the drawing, never its controls or panel titles.
  Mono stays only for identifiers, timestamps and aligned numbers.
- **Mark the subject with a solid step**, a lighter surface and weight, not
  an outline, a glow, a translucent wash or a dot with no meaning. Status
  colors mean status; one accent goes on the thing that matters.
- **Framing.** One hero surface with at most one satellite that straddles its
  edge (about a third outside) over chrome or filler, never over the subject.
  Start flat: no tilt unless it is earned. A window that would stop at an
  arbitrary line fades out at its foot with a mask, over filler only.
- **Imagery earns its place.** Real photos, never gradient blobs standing in
  for them. A made-up business's photos are generated locally and show no
  real people or clients (`public/illustrations/`).
- **Compact is a second design.** Below the width where the full drawing
  reads, recompose (the page anatomy shows only its phone, with every pin)
  instead of shrinking type below 11px.
- **Data never rewinds in view.** A scene that adds things (posts landing,
  bars filling, notes pinned) plays once when it arrives and holds its
  finished frame; leaving the viewport resets it unseen. Only ambient motion
  with no data in it loops (an audio wave, people moving along a journey, a
  feed conveyor whose reset is invisible).
- **A drawn light site may carry its own palette.** The page anatomy's site
  is a light document over the dark canvas, so it uses its own paper and
  sage tokens, scoped to `website-design-anatomy.module.css`.

### Proof

Real client work is the hero of the site. Use the screenshots in
`public/case-studies/` inside `BrowserFrame`, marquees, and tilted walls.
Numbers come only from `lib/proof-metrics.ts` and verified case-study
metrics (`getCaseStudyMetric`). Former clients (`lib/former-clients.ts`)
never appear on proof surfaces.

### CTAs

Two grammars only: the white pill (`Button` default, or `WaitlistButton`)
and the outline pill (`Button variant="outline"`). The white pill is for the
waitlist and always reads "Tell us about your business" (`WAITLIST_CTA` in
`lib/waitlist.ts`, `FREE_AUDIT_CTA_TEXT` in `lib/constants.ts`, the header
pill, the bottom action bar); only the waitlist form's own submit button says
"Join the waitlist". Secondary actions such as "Read the case study" use the
outline pill, and a hero's secondary action is a quiet text link. Long pages never go more than a section or two without a way onto the
waitlist (`InlineWaitlistCta`). Internal links use `ArrowRight`;
`ArrowUpRight` means the link leaves the site. Inline text links use an
arrow icon. Every core route ends with `FinalCta`. One page-scoped exception:
on `/app` the App Store link (`AppStoreButton`) takes the white pill, because
installing is that page's job; it still closes on the waitlist.

### Status

`WaitlistStatus`, the footer capacity line, and the `IntakePass` ticket are
the only urgency devices. The pass shows standing policy only ("<Month>
intake", Fully booked, Waitlist open, First pick: waitlist members) with a
faint holographic foil. The month is always the live `<WaitlistIntakeMonth />`.
Never invent spot counts, countdowns, or deadlines.

### Audience proof

Prism's own reach is proof that it can put fresh eyes on a client. Show
channel totals from `SOCIAL_PROOF` and the dated Reel insights in
`TOP_REELS` (`lib/proof-metrics.ts`) as phone screenshots of the analytics
screen only, never the third-party footage the reels clip. Keep the YouTube
caveat (channel views include earlier channel content) visible wherever 5.8M
appears.

## Motion

Motion should feel like light moving through glass: smooth, purposeful, and
quiet enough that text stays readable.

- **Tokens.** Every transition and keyframe uses one of four easing curves
  and six durations, defined once on `:root` in `app/globals.css`:
  `--ease-out` (the default), `--ease-in-out`, `--ease-drawer` (sheets, bars,
  the band morph), `--ease-in`; `--dur-press` 120ms, `--dur-ui` 220ms,
  `--dur-sheet` 320ms, `--dur-enter` 560ms, `--dur-count` 700ms,
  `--dur-refract` 1200ms. In Tailwind write `duration-(--dur-ui)
  ease-(--ease-out)`. No curve overshoots. `__tests__/design/motion-tokens.test.ts`
  rejects any raw `cubic-bezier(` outside the token block.
- **Verbs.** Rise (`prism-rise`, `data-reveal`): new information arrives,
  14px and opacity over `--dur-enter`, never on an h1 (the headline paints in
  the first frame). Refract: the hero accent word arrives white and refracts
  into the spectrum once, then one glint crosses it and it rests; never
  looped, because an outcome stays put. `text-spectrum` pans once and rests.
  Press: a 0.97 scale over `--dur-press`.
- Allowed: the responsive spectrum and its pause control, the closing glass entrance, service preview sequences, the accent
  word's single refraction, marquees (`Marquee` rails such as the logo rail),
  scroll reveals (`Reveal`), count-ups (`HomeCountUp`), pointer spotlights
  and parallax, the slow spectrum beam, the live dot ping, the story deck
  recede and capture browsing, the service band morph, the intake pass foil,
  the flagship case-study tool scenes and their sticky crossfade, the `/app`
  tabbed phone tour (`components/prism-app/`), the `/app` hero stage and its
  play-once tiles (see below), hover lifts of 1 to 2px, press states.
- Loops pause off screen: `LoopVisibility` marks marquees, `[data-loop]`
  containers and page sections `data-offscreen="true"` outside the viewport
  and `globals.css` pauses every animation inside them. The logo rail and each
  browsing project have their own `LoopToggle`. Pause holds the current frame.
  Reduced motion omits controls and displays the complete static content. `HeroLoopingVideo`
  mounts its `<video>` only once the frame is about a screen away.
- No animation library: CSS, the tokens, and small client islands only
  (`framer-motion` and `lib/animations.ts` were removed on 2026-11-25).
- `/app` (Prism Grow) is the one product page with a 3D phone. Its hero
  lines rise out of clipped slots; the phone rises from a backward tilt and
  settles flat, then floats a few pixels; a blurred spectrum halo (a soft
  glow, never the homepage fan) turns slowly behind it; the demo's latest
  alert drops in over the phone's top edge and holds. With a fine pointer
  the hero, demo and sign-in phones turn up to about 12 degrees toward the
  cursor (`AppTilt` writes `--tx`/`--ty`; CSS does the rest, with
  `perspective()` inside each transform). On desktop the hero phone tips
  back as the page scrolls away and the release timeline's rail fills
  through view, both as CSS scroll timelines behind `@supports`, so
  browsers without them keep the finished frame. Bento bars, counts and
  alerts play once on arrival (`AppArm`) and never rewind in view.
- Transform and opacity only (plus the CSS `@property` beam angle).
- Every loop sits behind `prefers-reduced-motion: no-preference`. The base
  style is always the finished frame, so reduced-motion, no-JS, and
  screenshot runs see complete content.
- No autoplaying video outside `HeroBackgroundLoop` and `HeroLoopingVideo`.
  "Live" site previews are tall still captures moved with transforms; a
  flagship case study may play a short muted screen recording of the live
  site through `HeroLoopingVideo` (poster first, paused off screen).
- Never use `content-visibility` on content that must appear in full-page
  captures (locked screenshots, print): it blanks off-screen sections.

## Copy

Use the prism-writing skill, `prism-brand` pack.

- Lowercase headlines, second person, short lines, benefit first.
- No em dashes. No "unlock", "elevate", "seamless", "world-class",
  "cutting-edge", "revolutionary", "game-changing", "supercharge".
- No guarantees of growth, rankings, or results. Verified numbers only, with
  their source and date nearby.
- One CTA label everywhere: "Tell us about your business" (the button names
  what the owner does; the capacity line beside it keeps the honest
  scarcity). "Join the waitlist" stays fine as prose and as the waitlist
  form's submit button.
- Dynamic flow copy adapts to user context without adding clutter: the waitlist reflects URL prefills, chosen timing, first name, and one-tap goal starters; `/waitlist/thank-you` greets recent same-tab applicants via `sessionStorage` without putting PII in URLs; `/case-studies` surfaces an industry context strip on filter selection; `/faq` offers quick-search chips and a mobile topic-jump strip; service pages carry `?focus=` through the navbar CTA and tailor `ServiceSiblings` descriptions.

## Do

- lead with real work and real numbers
- use stock shadcn components and the `components/prism` kit
- keep the spectrum rare so it stays special
- keep every page ending at the waitlist

## Do not

- invent proof, urgency, or testimonials
- reintroduce pixel-styled primitives, gold accents, or ivory text tokens
- use glassy gradients as decoration without a job
- hide content behind animation
