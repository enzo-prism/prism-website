---
version: alpha
name: Prism Daylight System
description: The design contract for the Prism marketing site. A light room, one glass prism and one sunbeam, with the traced spectrum as the only brand color and a site-wide lights-off mode.
colors:
  primary: "#0C0E12"
  canvas: "#E4E7EC"
  card: "#F3F5F7"
  canvas-night: "#050607"
  card-night: "#0F1114"
  paper: "#FFFFFF"
  room-website: "#0B2149"
  room-content: "#51200C"
  room-ads: "#0A3324"
  room-aeo: "#2A1B57"
  spectrum-red: "#F94335"
  spectrum-orange: "#FE860F"
  spectrum-yellow: "#F6C835"
  spectrum-green: "#3EC25F"
  spectrum-blue: "#2F7BEF"
  spectrum-violet: "#8451E3"
typography:
  hero:
    fontFamily: "Mona Sans"
    fontSize: 108px
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.062em"
  display:
    fontFamily: "Mona Sans"
    fontSize: 104px
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.055em"
  title:
    fontFamily: "Mona Sans"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.05em"
  heading:
    fontFamily: "Mona Sans"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Mona Sans"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.012em"
  body-md:
    fontFamily: "Mona Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.01em"
  eyebrow:
    fontFamily: "Mona Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-0.01em"
rounded:
  none: 0px
  control: 10px
  card: 14px
  panel: 20px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
  section: 96px
components:
  primary-button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    typography: "{typography.body-md}"
    rounded: "{rounded.control}"
    padding: 24px
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.card}"
    padding: 24px
  panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.panel}"
    padding: 40px
  room-website:
    backgroundColor: "{colors.room-website}"
    textColor: "{colors.paper}"
    typography: "{typography.body-md}"
    rounded: "{rounded.panel}"
    padding: 40px
  room-content:
    backgroundColor: "{colors.room-content}"
    textColor: "{colors.paper}"
    typography: "{typography.body-md}"
    rounded: "{rounded.panel}"
    padding: 40px
  room-ads:
    backgroundColor: "{colors.room-ads}"
    textColor: "{colors.paper}"
    typography: "{typography.body-md}"
    rounded: "{rounded.panel}"
    padding: 40px
  room-aeo:
    backgroundColor: "{colors.room-aeo}"
    textColor: "{colors.paper}"
    typography: "{typography.body-md}"
    rounded: "{rounded.panel}"
    padding: 40px
---

# Prism Daylight System

## Purpose

This is the code-facing design contract for design-prism.com. It describes the
system that ships in this repo so every route speaks one visual language.

The site has one job: make a business owner think **"these people are
excellent, and I want them on my business."** Prism is fully booked, so the
waitlist is the only sales action. Every page should build desire and end at
the waitlist, whose one button label is "Tell us about your business".

Prism should feel:

- bright and calm, like a studio in the morning
- precise, like a well-made product
- alive: real work in motion, live status, light the visitor can move
- premium through restraint and proof, never through adjectives

The idea is **one glass prism, one sunbeam**. Daylight fills the page. Where
the beam meets glass it becomes the spectrum, and each service is one ray of
it. The visitor can turn the lights off, and every page ends in the dark with
the beam still on.

The brand tagline is **"impossible is temporary."** It is the founder’s motto and closes the footer. The homepage H1 is **"turn attention into growth."** (on portrait phones it grows up to 14vw within the gutters). Every business has something that
feels out of reach; the site shows Prism making it temporary: the client's
"impossible" in each featured story, the founder's motto, and the closing
"tell us your impossible." Use the tagline as written, never paraphrased.

## Code anchors

- `app/globals.css`: tokens, type utilities, the lit surface and hover
  classes (`caustic`, `lift`, `ray-link`), motion tokens and reveal classes.
- `lib/light.ts` and `components/light/*`: the light itself.
  - `LightScene` / `LightStill`: the traced prism on the homepage
  - `LightSwitch`, `use-lights`: the lights control
  - `LightField`: header tone over dark sections, pointer position for `caustic`
  - `LightSpill`: the band of sun behind secondary page heroes. It reaches past
    its hero, so `app/globals.css` positions whatever follows that hero and the
    light always falls behind the words
  - `PrismIcon` (`icons.tsx`): the icon set, whose strokes redraw when the
    nearest `[data-icon-host]` is hovered or focused
  - `SiteFilm`, `light-frames`: client site recordings and frame sources
- `lib/services.ts`: `PRISM_SERVICE_BANDS`, `PRISM_SERVICE_GROUNDS` and
  `serviceBandTransitionName` (see Service rooms).
- `components/ui/*`: shadcn primitives on these tokens.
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
  and CSS modules beside them (`home.module.css`, `home-services.module.css`, `film/`).

## Color

- **Two lights, one set of names.** `:root` is day and `.dark` is night. The
  same tokens exist in both (`background`, `card`, `popover`, `foreground`,
  `muted-foreground`, `subtle-foreground`), so components never branch.
- `.dark` works on any element, not only `<html>`. Put it on anything that
  must stay dark by day: media frames, service rooms, the footer.
- `white` and `black` in Tailwind classes follow the light: `text-white` and
  `bg-white/10` are ink by day and white by night. For a white that never
  changes use `text-paper` or `bg-[#fff]`.
- Surfaces are lit, not outlined: `bg-card` with
  `shadow-[var(--edge-light),var(--shadow-rest)]`. A hairline is for tables
  and lists only. The quiet button is the one exception: it carries a 1px
  `--input` edge, because a lit surface disappears on a card or in the spill.
- Numbers are set in the regular figures. `tabular-nums` is remapped in
  `app/globals.css` because the tabular set in Mona Sans looks like code.
- On phones the beam in `FinalCta` starts below the buttons, never behind the
  copy.
- Phones get a brighter day: below `md` the paper is `#f3f5f8` and cards are
  white with a tighter shadow, because the desktop's cool grey reads as dull on
  a small bright screen. `lib/light.ts` gives the browser bar
  the matching color at each width.
  Night is unchanged.
- The browser never makes its own dark version. Every `color-scheme` carries
  `only` (`light only`, `dark only`), in the CSS and in the meta tag from
  `lib/light.ts`. Without it, Safari 27.3 and Chrome on Android repaint the day
  on a phone in dark mode and leave the prism pictures light, so the words over
  them disappear. Check a color change with Chrome's "Enable automatic dark
  mode" rendering option on: the day must look the same.
- Display settings on the visitor's device are part of the design.
  `globals.css` ends with them: Increase Contrast (`prefers-contrast: more`)
  puts small print and hairlines at full strength on both papers, Smart Invert
  (`inverted-colors`) turns our canvases back so the glass keeps its colors,
  and Windows contrast themes give every button an outline. A new canvas or CSS
  background picture needs the same Smart Invert rule.
- A one-color brand mark gets `theme="dark"` on `BrandLogo`: both files ship
  and the lights pick one. `theme="light"` alone vanishes with the lights off.
- **The spectrum** is the only brand color, and it is always light: the prism
  scene, the `caustic` a card throws on hover, chart marks, and the four
  service rooms. Never a text fill, a gradient wash or a blurred blob.
- `live` green is only for status (the waitlist dot).
- Page-scoped exceptions: `/chatgpt-ads` (its own warm palette, day and night), the Tar Heel
  pages (pinned dark) and drawn client interfaces.

## Typography

- Mona Sans variable for everything. Display sizes use its width axis
  (`[font-stretch:var(--display-width)]`). Monospace is for code only.
- Scale utilities: `text-hero` (homepage h1), `text-display` (other h1s),
  `text-title` (section h2), `text-heading`, `text-lead`.
- Headlines are **lowercase** (Prism house style, see the prism-writing
  skill), short, and end with a period. Proper nouns keep their capitals.
  Body copy uses normal sentence case.
- Headline color is solid. No gradient text. The one exception is the footer's
  oversized wordmark, which is decoration: a ray of the spectrum passes
  through it under the pointer or the scroll.
- Labels are 13px or larger, sentence case. No tracked capitals. Skip the
  label above a headline unless it adds a fact.
- Balance display headlines (`text-balance`), `text-pretty` for body.

## Layout

- `prism-container`: max width 76rem with safe-area gutters.
- Section rhythm: `py-16 sm:py-24` (`Section`). Space separates sections.
- Headlines sit on the left edge. A hero is a split: headline left, lead and
  actions right, then the work across the full width.
- Mix section shapes: open ledger, rail, bento, room, split. Never stack
  three identical card grids.
- Radius: controls 10px, cards 14px (`rounded-2xl`), panels 20px
  (`rounded-3xl`). Pills are for avatars and dots only.
- Mobile first: 16px side gutters minimum, no horizontal scroll, tap targets
  at least 44px. A standalone text link that has to stay small on screen takes
  `tap-area`, which adds 12px above and below and 8px at each side to what a
  finger can hit without moving anything. Keep 24px between stacked ones, and
  leave it off links that share a sentence, so no two areas overlap. Full-height
  layouts use `svh`, never `100vh`. Wide tables become stacked cards below
  `md`.

## Components and patterns

### Header

Clear at the top of every page, then a blurred bar after 8px of scroll: logo,
`NavigationMenu` (Work, Services, Wall of Love, How we work, Pricing), the
lights switch, then the primary "Tell us about your business" button. It turns
dark while a `[data-night]` section is behind it; on a service page the
header also carries `data-over-room`, which CSS reads for the first paint. The Services menu
lists the four services, AEO first, each with its glass object, an "All services"
link and the waitlist card. Below `md` the bar is the logo, the lights switch
and the 44px menu button; the waitlist moves to the bottom action bar. The
phone menu is a portaled full-height panel with focus, Escape, scroll-lock and
inert handling.

From `lg` the row is a three-column grid, so the links sit on the page centre
(they shift left only when the button needs the room, below about 1180px).
Every link, Services included, shares one shape: 40px tall, 15px type, control
radius, a quiet fill on hover and for the current page. The scrolled bar keeps
`--header-fill` paint over the blurred page and a hairline below. The Services
panel is centred under the links and clears the bar; a mouse click never snaps
it shut after hover opened it. With the phone menu open the bar is opaque and
drops its own button, because the panel carries it.

Never put an overflow clip (`overflow-x-clip`, `overflow-hidden`) on the
header or any ancestor of the Services menu. Safari applies a one-axis
`overflow: clip` to both axes once the panel is composited, so the open menu
shows as a thin strip under the bar.

The header's lower edge measures page progress with a thin spectrum driven
by a root scroll timeline. Primary actions reflect one passing highlight on
hover or keyboard focus. Both effects respect reduced motion.

### Hero

The homepage pairs “turn attention into growth.” with a hovering, bevelled
fan of seven triangular glass plates. Their bevels, glints and internal
reflections are calculated in `components/light/dispersion.ts`. The beam and
spectrum are art-directed to pass through the same point as the glass turns.
The objects are decorative and separate from the official Prism mark.

The HTML picture and interactive canvas have the same framing. Generate
the day and night pictures with `pnpm exec node scripts/render-dispersion.mjs`
on Node 22.18 or later after changing the shader. These exposures also close
the homepage and the other core routes. Reduced motion, Save-Data, no script,
a lost graphics context or no WebGL2 retain the finished picture.

At 1024px wide and 640px tall and above, stack the lead words to balance
the height of the glass. The final line keeps “into growth.” together, with
a lighter forward lean on the last word. On smaller displays use two lines.
The longer line measures about 6.35em in Mona Sans. Allow 6.45em across
the usable phone width to leave a little room at the last glyph. On tablets
the headline caps at 13.5vw or 7.25rem. In a landscape window 560–1023px
wide and at most 500px tall, use the wide camera with a top anchor and two
44px actions. On very wide displays cap the room at 104rem, feather its
sides and keep the text on the usual 76rem grid.

The light dial offers 101 horizontal positions. It appears only after the
first draw and has a 44px touch area. Short landscape windows omit the dial.
The adjacent Fold glass button gathers the plates and shifts the light.
Unfold glass restores the spread and central beam. Both controls stay
outside the artwork so the native interactions work by touch and keyboard.
The 2.4 second opening gives way immediately to pointer, dial or scroll.
An 85ms exponential response smooths both axes. The renderer reduces the
moving resolution when frames run slow and spends up to 4.4 megapixels on
the held exposure. It sleeps when settled, hidden or off screen.

“Play showreel” opens a dark, full-screen dialog on demand. Each client has
six seconds. Seven strips of colour cross at each cut and disappear on
pause. The camera changes angle, reads down the real capture and brings
in the phone. In portrait, the phone leads. The four chapter buttons, time
slider, pause, replay and case-study link share a playhead. Reduced motion
opens paused, with stationary images and cuts between chapters. Keep the
direct “See the work” route available independently of playback.

`LightSwitch` in the header and footer turns the lights off. The change opens
as a circle from the control (View Transitions) and is remembered in `localStorage`. An
inline script sets it before first paint. Day is the default.

### The attention film

`HomeAttention` (`components/home/film/`) connects the client results to the four services. A scattered crowd of points becomes an eye, the eye a beam,
the beam goes through the prism and leaves as the four services, and the
services bend up into growth. It is one WebGL2 draw call whose points have no
stored state, so any scroll position is a finished frame and it plays both
ways. Ink on the page by day, light on black at night. It draws only while on
screen and thins itself when frames run slow. The captions and service links
are HTML. Reduced motion, no script and no WebGL2 get a plain section over a
still (`public/film/`). The film loads within one viewport of the section. The four
marks above the caption track its current scene in either direction.
The section occupies 340svh on desktop and 310svh below 768px. Subtract
one screen for the stage itself to get 240svh and 210svh of movement.
Below 620px high or 320px wide, or with Save-Data, use the still layout.
Every scene must show the idea its caption names.

Every rule that sets `animation-timeline` also sets `--scroll-play: running`,
so the off-screen pause skips it. A paused scroll animation comes back stuck.

### Glass objects

Each service is an object in its own coloured glass: a site window, a play
mark, a megaphone, a chat bubble (`GlassArt`, `components/light/glass-art.tsx`).
The colour on the floor is traced light, not a drop shadow
(`scripts/glass-scene/`). `light="page"` follows the lights switch;
`light="room"` is the night picture blended into a dark service room. Use
them for the four services only, one per card, beside or below the words
and never behind them.

With `turns`, the pointer moves the camera a little closer and steers the
glass across its `[data-glass-host]` card. A centre hover or keyboard focus shows the bevel. On
touch screens the page and the swipe row turn the glass as they scroll.
Keep the object and the light it casts in the same exposure, including on
the way back. The middle exposure is always the sharp HTML still. Reduced
motion and Save-Data keep that still.

The homepage frames the triangle and bubble a little larger to give them
the same weight as the window and megaphone. On phones reserve the picture
by card width so longer captions can grow without cropping the glass. Keep
the full turn clear of the arrow and the screen edge. Lift the night
exposure so the rim stays visible. The light below each card takes its
colour from that service's band.

The stills come in four widths. Load only the views along the turn, at most
three ahead, and release them when the card leaves the screen. A small
object in the Services menu (`.nav-glass`) blends into its tile.

The closing scene takes 240svh when it fits. Pin it from 768px wide
and 640px tall, or on tall phones at least 740px high with width/height
at most 0.6. Otherwise let the invitation take its natural height so
the light stays clear of the text and button.

The homepage closes with `HomeFinale`: "impossible is temporary." loses its
"im" on scroll, "possible" holds alone, fills with the spectrum and carries
the light while the day scene goes dark, then the waitlist. Other core routes close
with `FinalCta`, the same night scene. The footer is always dark.

Service pages use `ServiceHero` (see Service rooms). Long-tail pages use
`LandingHero` with `LightSpill`, one band of white sun.

`/website-design` also carries a drawn page anatomy: a made-up family dental
practice's site with numbered pins matching a list of design principles. It is
marked "Illustrative page layout" and uses no client data.

### Service rooms

Each service owns one ray of the spectrum everywhere it appears
(`lib/services.ts`): Website Design blue, Content orange, Ads green, AEO
violet. `PRISM_SERVICE_BANDS` is the light and `PRISM_SERVICE_GROUNDS` is the
dark room it falls in. The same four rooms open the service pages, and mark
the `/services` tiles, the pricing cards, the lead card of each service bento,
the sibling links, and posts without cover art. A room is always `.dark` with
white text.

The bands share a view-transition name (`serviceBandTransitionName`, wrapped in
`BandTransition`), so one morphs into the other on navigation where supported.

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

The phone has its own compositions, not the desktop stacked in one column
(2026-12-22):

- Display type is sized in `vw`, so a headline fills the screen at 320 and at
  430. The primary action in a hero or closing band is full width.
- The narrowest phone we design for is 320px. Many Android
  phones are 360px. Below 375px a button may drop its trailing arrow
  (`max-[374px]:[&>svg]:hidden`) and a tile may stack, but words
  never touch or cross the edge of the box that holds them. A grid that holds a
  button or truncated text needs `minmax(0, 1fr)`, or it grows past the screen.
- Safari's Page Zoom at 125 to 175% lays a phone out 230 to 320px wide. Below
  340px `globals.css` lets long words break, buttons take a second line and
  grid items shrink. Check a new page at 268px too: nothing may leave the
  screen. Use `max-[19.9rem]:` for a type size there, since Tailwind cannot
  order a px width against `max-md`.
- A phone on its side is about 390px tall with a notch on one end. Text clears
  the notch through `prism-container` or the same `env(safe-area-inset-*)`
  padding, and `text-hero` sizes itself from the height.
- `PhoneRail` (`components/prism/phone-rail.tsx`) turns a set of equal cards
  into one swipe row below `md`, with the next card showing at the edge and a
  spectrum line that follows the scroll. From `md` it is the caller's grid.
  Use it for three or more cards; keep one lead card or numbers in the flow.
- iPhone Safari colors the status bar from the `.status-strip` bars in the
  navbar. A page that opens on its own ground, like a service room, needs its
  own bar there, or a pale strip shows above it. `theme-color` does not do it.
- The strip behind Safari's bottom bar works the same way. `GroundStrip`
  (`components/light/ground-strip.tsx`) lays a 6px bar there in the color of
  the `[data-night]` section at the foot of the screen, and makes a new bar
  for each color, because Safari looks again only when one appears. A new dark
  section needs `data-night` and a solid background.
- Pictures of light never end in a line. A closing scene fades out before the
  footer (`.night-room`), and on a dark page it also fades in at the top.
- The portrait prism is as wide as the phone and measured in `vw`. Its prism
  starts about 80vw above the foot of the section, and the section reserves
  84vw (`phone-scene-foot`), so words and buttons never cross it.
- Client work is shown as the client's phone site. The homepage stories stand
  it in the tile and stick under the header as the next one slides over; the
  work gallery's half-width tiles crop the phone capture, not the desktop one.
- With no hover, light rests on: the primary button keeps its caustic and
  icons keep their colored ray.
- Every line of text on a phone holds 4.5:1 (3:1 at 24px and up) against the
  pixels actually behind it, lights on and off: measure over the ray, the
  photo or the tint, not against the token. In a service hero the quiet text
  is a softened white, because the stock dark grays fade on a lit color.
- Sections are `py-14` on phones, cards 20 to 24px inside.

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

### Prism logo

The mark is the official 2024 logo: a white chevron with a magenta fringe on
its right edges and a cyan fringe at the base, on black. Every on-site mark
renders that artwork (`public/brand/prism-mark.png`, the logo file with the
black keyed to transparency) through `PrismMark`, so the colors match the
original exactly on any dark surface. The header and footer lockup
(`PrismLogo`) sets it in a black rounded tile, the way the logo square
reads, beside the "Prism" wordmark. Do not redraw, recolor, or
trace the mark; the favicons (`favicon-rounded.png`, `favicon-large.png`,
`favicon-small.png`, `favicon.ico`) are the same artwork on black, scaled so
the chevron fills about two thirds of the square.

### Client logos

Real logos only, from each client's own site or repo, stored in
`public/clients/logos/` with a manifest that records the source. Never redraw,
recolor creatively, or invent a mark. Every logo is one
quiet ink tone, stronger on hover, through `ClientLogo`'s
mask, sized by equal optical area so square seals and long wordmarks weigh
the same. Nameless marks and unreadable seals get the client name beside
them; a client without a logo shows its name. Former clients never appear.

Third-party product logos use `BrandLogo`. Pass `theme="dark"` when the mark
changes with its background; both files render and CSS shows the right one.

### Featured stories

The homepage `#work` shows four clients on their own ground colors, two that
sell to consumers and two that sell to businesses: Exquisite Dentistry, Olympic
Bootworks, Practice Transitions Institute and Mach 1. Each full-width tile
names the client and who they sell to, states the "impossible" (Prism's
framing, never quote marks), and links once to the case study. Wide layouts alternate the copy and paired screens, with the play control
on the edge opposite the phone. The location and sequence number form a
small index. Seven diagonal reflections in the client's colour cross the stage
while the device enters. On phones the capture rises on its own. `SiteFilm` plays a muted recording on hover or tap where one
exists, with a poster first and its own control.

### Case studies

The Work gallery displays real desktop captures on a shallow arc with
a level centre and up to three neighbours per side. Use taller phone
captures below 640px and parallel projection for tall panes and WebKit.
Keep the centre screen and its caption linked to the same project. Support
drag, horizontal swipe, arrow keys and 44px or larger arrow buttons.
Leave vertical scrolling native. The gallery rests until the visitor
acts and advances without easing under reduced motion. The full list and
filters remain below it.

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
  case Mona Sans at 11px or larger.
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
  is its own light document, so it uses its own paper and
  sage tokens, scoped to `website-design-anatomy.module.css`.

### Proof

Real client work is the hero of the site. Use the screenshots in
`public/case-studies/` inside `BrowserFrame`, marquees, and tilted walls.
Numbers come only from `lib/proof-metrics.ts` and verified case-study
metrics (`getCaseStudyMetric`). Former clients (`lib/former-clients.ts`)
never appear on proof surfaces.

### CTAs

Two grammars only: the solid button (`Button` default, or `WaitlistButton`),
ink by day and white by night, and the quiet one (`Button variant="outline"`).
The solid button is for the
waitlist and always reads "Tell us about your business" (`WAITLIST_CTA` in
`lib/waitlist.ts`, `FREE_AUDIT_CTA_TEXT` in `lib/constants.ts`, the header
button, the bottom action bar); only the waitlist form's own submit button says
"Join the waitlist". Secondary actions such as "Read the case study" use the
quiet button, and a hero's secondary action is a quiet text link. Long pages never go more than a section or two without a way onto the
waitlist (`InlineWaitlistCta`). Internal links use `ArrowRight`;
`ArrowUpRight` means the link leaves the site. Inline text links use an
arrow icon. Every core route ends with `FinalCta`. One page-scoped exception:
on `/app` the App Store link (`AppStoreButton`) takes the solid button, because
installing is that page's job; it still closes on the waitlist.

### Status

`WaitlistStatus` and the footer capacity line are the only urgency devices.
The month is always the live `<WaitlistIntakeMonth />`. Never invent spot
counts, countdowns, or deadlines.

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
  up to 1.5svh or 14px over `--dur-enter`, never on an h1. Start 48px
  before entry, finish opacity over `--dur-sheet` and cap stagger at 120ms. Catch the light
  (`caustic`): a card throws a thin spectrum along the edge nearest the
  pointer. Lift (`lift`): 2px and a longer shadow. Redraw (`PrismIcon`): the
  icon's strokes are drawn again by a ray. Press: 0.97 over `--dur-press`.
- Hover effects run only for `(hover: hover)`; focus gets the same state.
- Loops are rare: client rails (`Marquee`), the live dot, and case study tool
  scenes. Everything else plays once or follows the visitor.
- Loops pause off screen: `LoopVisibility` marks marquees, `[data-loop]`
  containers and page sections that animate `data-offscreen="true"` outside
  the viewport (a section with nothing to pause is left alone, because marking
  it restyles everything inside)
  and `globals.css` pauses every animation inside them. The logo rail
  holds its current frame under the pointer and has no button.
  Reduced motion displays the complete static content. `HeroLoopingVideo`
  mounts its `<video>` only once the frame is about a screen away.
- No animation library: CSS, the tokens, and small client islands only
  (`framer-motion` and `lib/animations.ts` were removed on 2026-11-25).
- `/app` (Prism Grow) is the one product page with a 3D phone. Its hero
  lines rise out of clipped slots; the phone rises from a backward tilt and
  settles flat, then floats a few pixels; the demo's latest
  alert drops in over the phone's top edge and holds. With a fine pointer
  the hero, demo and sign-in phones turn up to about 12 degrees toward the
  cursor (`AppTilt` writes `--tx`/`--ty`; CSS does the rest, with
  `perspective()` inside each transform). On desktop the hero phone tips
  back as the page scrolls away and the release timeline's rail fills
  through view, both as CSS scroll timelines behind `@supports`, so
  browsers without them keep the finished frame. Bento bars, counts and
  alerts play once on arrival (`AppArm`) and never rewind in view.
- Transform and opacity only.
- Every loop sits behind `prefers-reduced-motion: no-preference`. The base
  style is always the finished frame, so reduced-motion, no-JS, and
  screenshot runs see complete content.
- No autoplaying video outside `HeroBackgroundLoop`, `HeroLoopingVideo` and
  `SiteFilm`.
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
- check every change with the lights on and off, on a phone and a desktop
- keep the spectrum as light, so it stays special
- keep every page ending at the waitlist

## Do not

- invent proof, urgency, or testimonials
- use gradient text (the footer wordmark and the closing "possible" aside), blurred color blobs, grid or noise backdrops
- put icons in boxed tiles, or labels in tracked capitals
- outline cards with hairlines
- hide content behind animation
