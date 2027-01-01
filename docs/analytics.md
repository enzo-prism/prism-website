# Analytics

How measurement works on design-prism.com, and the operational steps that live
outside this repo.

## Project applications and site reviews

The project application retains the existing accepted-receipt and `generate_lead` join on the opaque waitlist submission ID. Filter to the production marketing hostname for reporting. Existing project receipts may predate the `intake_type` field. Keep those eligible. Exclude records marked `site_review` from the sales reconciliation.

When diagnostic intake is open, `site_review_start` records first interaction, `site_review_error` records a rejected request or network failure, and `site_review_received` follows endpoint acceptance. The receipt ID also accompanies the GA4 received event. Vercel receives only the fixed form name. No diagnostic event calls the sales conversion helper. Human qualification, held conversations and wins belong in the prospects record. A site interaction or analytics event alone cannot establish those outcomes.

## Stack

| Surface               | What it is                                                          | Where it is wired                        |
| --------------------- | ------------------------------------------------------------------- | ---------------------------------------- |
| GA4                   | Property `G-P9VY77PRC0` (override: `NEXT_PUBLIC_GA_MEASUREMENT_ID`) | `utils/analytics.ts` at route commit            |
| Google Ads            | Account `AW-11373090310`, lead conversion action (purchase is legacy/inert) | `lib/constants.ts`, `utils/analytics.ts` |
| Vercel Web Analytics  | Pageviews + custom events                                           | `components/vercel-analytics.tsx`        |
| Vercel Speed Insights | Core Web Vitals                                                     | `app/layout.tsx`                         |
| Hotjar                | Session replay and waitlist milestones, deferred until interaction or timeout | `lib/hotjar.ts`                         |

`IS_ANALYTICS_ENABLED` (in `lib/constants.ts`) gates all GA/Ads sending to the
real production environment. Preview deployments build with
`NODE_ENV === "production"` too, so the gate keys off `NEXT_PUBLIC_VERCEL_ENV` —
without that, preview traffic and QA lead conversions would land in the live
property. Vercel Web Analytics needs no such gate: its reporting is
production-only by design, and preview events are segmented out.

## Waitlist recordings and search reporting

Hotjar site `3698826` only loads on the production Prism domain. Filter recordings
by `waitlist_step_focus`, `waitlist_step_business`, `waitlist_step_contact`,
`waitlist_form_start`, `waitlist_validation_error`, `waitlist_submit_attempt`,
`waitlist_submit_error`, or `waitlist_submit_success`. Success follows Formspree
acceptance. Events send only their fixed names. The form and personalized
confirmation text are masked in replay. The saved **Waitlist · Mobile taps**
heatmap shows the last 30 days; check its sample size and screenshot date.

In Search Console use the domain property `sc-domain:design-prism.com`. Filter
performance to HTTPS pages on `www.design-prism.com` to isolate the marketing
site. Its submitted sitemap is `https://www.design-prism.com/sitemap.xml`.
The GA4 Search Console link uses the Prism Website stream `12280177779`.

## Internal traffic opt-out (2026-11-09)

Open any page once with `?internal=1` and that browser stops reporting to GA4,
Google Ads, Vercel Web Analytics, and Hotjar. `?internal=0` turns reporting
back on. The flag is `localStorage.prism_internal` (`lib/internal-traffic.ts`,
used by Hotjar and the Google tag setup in `utils/analytics.ts`). Nothing is sent, so it
does not depend on the GA4 internal-traffic filter being Active, and it follows
laptops, phones, and agent browsers in a way IP rules cannot. Do this on every
browser the team or an agent uses on production. To debug real hits in GA4
DebugView, clear the flag first.

It does not stop bots: in the 28 days to 2026-11-08 only about 11% of GA4 users
registered any engagement, with Singapore and data-centre cities leading and
82% of sessions "Direct". Until bot traffic is blocked at the edge (Vercel bot
protection), report on engaged sessions, never raw users or sessions.

## Page views

`gtag('config', ...)` runs with `send_page_view: false`. Page views are sent
manually by `components/enhanced-analytics.tsx` on every route change, which
gives us sanitized URLs (no PII, no high-cardinality query params) and
attribution context that GA4's automatic page_view does not carry.

**This means GA4's Enhanced Measurement "page changes based on browser history
events" MUST stay off.** With it on, every client-side navigation is counted
twice. Run `pnpm audit:ga4` to check.

Page views queue on route commit before form impressions. When Next streams
a title after navigation, the Google tag receives that visit's events in order
once the title appears. A new route, page exit, or 600 ms timeout flushes the
queue with the path-based fallback. The Google tag also
receives the cleaned page location and referrer as defaults for automatic
events such as scroll. Query-only changes emit `search_params_change` and
keep the same page view. The first tracked visit queues sanitized
defaults before loading the tag asynchronously. Internal visits and Vercel
deployment hosts skip the loader.

## Portfolio engagement

- `showreel_open` counts dialog launches. `showreel_play` counts the first
  playback frame and each explicit replay. Pausing and resuming do not add
  starts. Reduced-motion visitors start paused.
- `showreel_chapter` records a chapter button click. `showreel_complete`
  records playback reaching the end, including after a seek. Dragging the
  playhead to the end while paused does not count.
- `work_project_select` records a change of gallery target with `select_method`
  (button, keyboard, preview, swipe or drag). Chapter and gallery selections
  carry the public client label in `cta_text` and surface in `cta_location`.

These are engagement events. Only confirmed waitlist acceptance counts as
`generate_lead` for this funnel. Leave starts and app store clicks unstarred.

## Events

`utils/analytics.ts` is the single entry point. `trackEvent` enriches every hit
with attribution + page context, runs the PII sanitizer, mirrors the event to
Vercel Analytics via `lib/vercel-analytics.ts`, then sends to GA4.

The sanitizer drops emails, phone numbers, raw URLs, and anything in
`FORBIDDEN_ANALYTICS_PARAM_KEYS`. Two deliberate exceptions:

- `OPAQUE_ID_PARAM_KEYS` (`transaction_id`, `item_id`) skip the phone-number
  heuristic, because a digit-heavy Stripe session id would otherwise be dropped
  and break conversion de-duplication.
- `TrackEventOptions.structuredParams` merges _after_ sanitization, for
  non-scalar GA4 params like ecommerce `items`. Only pass caller-constructed
  literals through it — never user input.

## Conversions

**Leads.** `trackFormSubmission` → `trackLeadConversion` → GA4 `generate_lead`
plus a Google Ads conversion. Two modes:

- `pending` (default) stores context in sessionStorage; the thank-you route
  mounts `LeadSuccessTracker`, which consumes it and fires. The waitlist instead uses immediate mode after Formspree accepts; its thank-you page does not emit a lead. Legacy `/thank-you?source=apply`
  keeps `ApplySuccessTracker`, but nothing posts to it anymore.
- `immediate` fires inline on confirmed submit. Use after confirmed acceptance, including before a redirect. The waitlist uses this mode with a stable `transaction_id` shared with the Formspree `submission_id`. Historical users were the retired `/website-intake`
  and `/contact` forms (both now 308 to `/waitlist`).

**`/contact` page-view leak (historical).** `/contact` `generate_lead` once equalled
`/contact` `page_view` because of a GA4 Admin "Create event" rule, not
first-party code. The 2026-09-12 audit found the Admin custom event list empty,
and `/contact` now 308s to `/waitlist`. Never mark `page_view` itself as a key
event.

**Lead values.** `lib/lead-values.ts` maps `lead_type` to an expected USD value
so Smart Bidding can weigh lead types against each other (the live one is `waitlist: 120`; `website_order: 300` and the intake/application values are kept for historical events). Before it
existed, every conversion was sent with `value: 1` — telling Ads that a
newsletter signup and a paid order were worth exactly the same. The numbers are
relative weights, not revenue reporting; re-tune them as close-rate data
accrues.

**Purchases (legacy, inert).** Nothing calls `trackPurchase` today; the `PurchaseSuccessTracker` component that called it was deleted (see [Legacy purchase redirect](#legacy-purchase-redirect)). When it was wired, `trackPurchase` fired GA4 `purchase` (with `items`) and, when
`NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL` is set, a separate Ads purchase
conversion. It is idempotent per `transaction_id` via localStorage, so a
reloaded or re-opened confirmation URL cannot double-count.

**Enhanced conversions (helpers only, not active).** `setEnhancedConversionUserData` normalizes and
SHA-256-hashes the buyer's email (and phone, when confidently normalizable to
E.164) and hands the digests to gtag as `user_data`. Raw values never leave the
browser, are never logged, and never pass through `trackEvent`. Requires
**enhanced conversions for web** to be enabled on the conversion action (with
the customer data terms accepted) in Google Ads — _not_ "enhanced conversions
for leads", which is the offline/CRM-upload product and would leave this data
unused.

`gtag('set', 'user_data', ...)` is page-scoped, and the buyer reaches the
purchase confirmation as a fresh document after a cross-origin Stripe redirect.
So the digests (never the raw values) are persisted to localStorage for 6 hours
and re-applied by `applyStoredEnhancedConversionUserData()` before the purchase
conversion fires. `set` only affects _subsequent_ events, so that ordering is
load-bearing in both places.

**ID length.** Google Ads caps `transaction_id` at 64 characters; a Stripe
Checkout Session id is 66. The Ads conversion therefore drops the fixed
`cs_live_`/`cs_test_` prefix. GA4 keeps the full id (100-char limit).

## Legacy purchase redirect

The old `/checkout/website/thank-you` page remains available for existing links,
but no longer mounts a purchase tracker. A public `session_id` (including a
well-formed `cs_live_` id) does not prove a paid transaction. Reporting a fixed
$300 from it could invent revenue; `cs_test_` must never count as production
revenue either. Re-enable purchase reporting only through verified live paid
Stripe sessions/webhooks, using the actual paid amount/currency and durable
transaction deduplication. Until then use Stripe as the revenue source of truth.
The unused purchase helper and tests remain for future verified integration.

Enhanced-conversion hashing helpers exist, but the current production lead
forms do not call them. Do not describe enhanced conversions as active.

## Runbook: things that live outside this repo

`pnpm audit:ga4` checks items 1 and 2 automatically by parsing the gtag.js that
Google serves for the measurement ID — that payload embeds the property's admin
settings, so drift is detectable without GA account access.

### 1. Turn OFF Enhanced Measurement history page views

GA4 Admin → Data streams → (stream) → Enhanced measurement → gear icon →
uncheck **"Page changes based on browser history events"**. Leave the other
enhanced measurement options alone. Without this, SPA navigations double-count.

### 2. Tag separation (RESOLVED 2026-07-25 — kept as history)

design-prism.com used to record every pageview in **four** destinations. A
single Google tag named "Family First Smile Care" had **12 tag IDs merged into
it** (six GA4 properties across four businesses, plus the Ads account) but only
**two destinations**: `G-54ESSN4BF8` and `AW-11373090310`. Any site firing any
of those 12 ids therefore wrote into a client's GA4 property.

Measured before the fix, last 7 days on `G-54ESSN4BF8` (Family First Smile
Care's retired property) by hostname:

| hostname                 | pageviews |    share |
| ------------------------ | --------: | -------: |
| www.design-prism.com     |       539 |    46.6% |
| localhost                |       291 |    25.2% |
| exquisitedentistryla.com |       111 |     9.6% |
| 127.0.0.1                |       109 |     9.4% |
| www.famfirstsmile.com    |       102 | **8.8%** |

Under 9% of the client's own property was the client's own site.

**What was changed**

1. Removed `G-SNZ80JMX80` ("Prism", a duplicate of Prism Website) as a
   destination on the `G-P9VY77PRC0` Google tag.
2. Turned OFF Enhanced Measurement "page changes based on browser history
   events" (see item 1) — SPA navigations were counted twice.
3. Removed `G-54ESSN4BF8` as a destination on the merged tag, reassigning it to
   a new, uninstalled tag named "FFSC retired property G-54ESSN4BF8 -
   detached". Google requires a destination be moved to another tag rather than
   deleted outright.
4. Created the missing GA4 -> Google Ads link on the client's LIVE property,
   `properties/518867337` (`G-L7MH47XYXL`, famfirstsmile.com) ->
   customer `3539046031`. It had none, which is why an actively spending
   campaign reported zero conversions while the property was recording ~50
   `generate_lead` events every 28 days.

**Verified end state** — every tag now resolves to exactly itself:

```
G-P9VY77PRC0    -> G-P9VY77PRC0     design-prism.com
AW-11373090310  -> AW-11373090310   Prism Google Ads
G-L7MH47XYXL    -> G-L7MH47XYXL     famfirstsmile.com (client)
```

`pnpm audit:ga4` exits 0. On the live site a client-side navigation now produces
exactly one `page_view` for `G-P9VY77PRC0` and nothing for any client property.

**Still open:** the client's `generate_lead` needs to be imported as a
conversion action in Ads and enabled for the Family First campaign. Google
surfaces newly linked GA4 key events on its own schedule (`purchase` appeared
within minutes; the custom events lag). Check Goals -> Conversions for
"Family First Smile Care, Website (web) generate_lead", enable it, and set it
primary for that campaign.

**Do not** remove `AW-11373090310` from the merged tag. Prism runs client
campaigns (Wong-DDS, Family First) out of that account, so it is load-bearing.

`pnpm audit:ga4` walks the destination graph transitively — an earlier version
parsed only our own tag payload and reported two destinations while the browser
was really sending to four.

### 3. Point the live Stripe link at the confirmation page (LEGACY)

Legacy: the site is now call-first, `lib/payment-links.ts` is gone, and the
Stripe link-management scripts (`update-website-payment-link.sh`,
`create-website-link.sh`, `create-stripe-links.sh`) were removed — recover them
from git history if an old payment link ever needs its redirect updated. The
existing live link already points at `/checkout/website/thank-you`.

### 4. Exclude `buy.stripe.com` as a referral (LEGACY, low priority)

Only matters if purchase tracking is re-enabled; the site no longer sends anyone to Stripe.

GA4 Admin → **Data collection and modification** → Data streams → (web stream)
→ Configure tag settings → **Show all** (the setting is hidden by default) →
**List unwanted referrals** → add `buy.stripe.com`.

Note the mechanism, because the common explanation is Universal Analytics
behavior that no longer applies: in GA4 a mid-session referral does **not**
start a new session. What actually happens is (a) the `buy.stripe.com` referral
attaches to the `purchase` event itself and feeds event-based attribution, so
the sale gets credited to Stripe rather than the campaign that earned it, and
(b) if checkout takes longer than the 30-minute session timeout — entirely
plausible — a genuinely new session does start, sourced to Stripe. Do this at
the same time as step 3, since the redirect is what creates the exposure.

### 5. Create the Google Ads purchase conversion action (LEGACY, skip)

Skip while purchase tracking is inert: `NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL` has no effect because nothing fires a purchase. Original steps:

Google Ads → Goals → Conversions → New conversion action → Website → category
**Purchase**. Copy the conversion label (the part after the `/`) into
`NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL` in Vercel's environment variables, then
redeploy. While there, enable **enhanced conversions for web** on the
conversion action and accept the customer data terms, so the hashed identifiers
the site already sends are actually used.

### 6. Decide how the lead and purchase actions interact (LEGACY, skip)

Only relevant if purchase tracking returns with the `$300` order. Original notes:

Once step 5 is live, one $300 buyer fires **two** conversion actions: the lead
at submit ($300) and the purchase at payment ($300). If both are marked
**Primary**, Ads sees $600 of value per buyer and bids on inflated returns.

Pick one:

- Mark the **lead** action Secondary (observation-only) and let the purchase
  action drive bidding. Cleanest once purchase volume is meaningful.
- Or keep the lead Primary and lower `website_order` in `lib/lead-values.ts` to
  an expected value (price × observed pay-through rate).

Two related constraints worth knowing: lead values only influence bidding under
**Maximize conversion value** or **Target ROAS** — under Target CPA or Maximize
conversions they are recorded but ignored — and tROAS wants roughly 15
conversions in the trailing 30 days before it behaves well. Also re-tune values
**rarely and in one batch**: each change can re-trigger the bid strategy's
learning period, which takes up to about two weeks to settle.

### 7. Delete the `/contact` page_view → `generate_lead` Create event (verified gone 2026-09-12)

GA4 Admin → Events → Create event. Remove any rule whose destination event
is `generate_lead` and whose condition is `page_view` (or `page_location` /
`page_path` contains `/contact`). Also check Google tag → Event settings
for a compiled analogue. That rule is what made `/contact` `generate_lead`
equal `/contact` `page_view` and inflated the starred key event. First-party
code never fired it on page view, and `/contact` itself now redirects to `/waitlist`. Re-check only if the starred key event count spikes again.

### 8. Open question — Consent Mode defaults for EEA visitors

`utils/analytics.ts` grants all four consent signals by default, with no
region scoping. That is defensible for genuinely US-only traffic, but Consent
Mode v2 has been required for EEA/UK traffic since March 2024, so the defaults require a consent-management review for traffic from those regions. The fix is a
region-scoped denied default ahead of the global granted one:

```js
gtag('consent', 'default', {
  region: ['EEA_COUNTRY_CODES', 'GB'],
  ad_storage: 'denied' /* … */,
})
```

Changing the defaults requires a consent decision and a way for visitors
to express their choice. The site currently has no consent banner.

## Verifying a change

- `pnpm test -- analytics` — unit coverage for the analytics module, the Vercel
  event mappings, lead values, and the (unused) purchase helper.
- `pnpm audit:ga4` — live GA4 admin configuration.
- GA4 **DebugView** with the GA Debugger extension — confirms real hits,
  including that exactly one `page_view` fires per navigation.


### Waitlist funnel (2026-09-14)

Prism is at capacity, so `/waitlist` is the only live sales form. `WaitlistForm` is a three-step flow since 2026-11-25 (`focus` = focus + timing, `business` = links + goals, `contact` = name, email, phone; before that five steps named `focus`, `timing`, `about`, `links`, `goals`, so compare step funnels only within one era) and emits `waitlist_form_view` (`prefilled_focus`, which only ever holds services because `parseWaitlistFocus` ignores `?focus=not-sure`; `prefilled_fields`, the names of the answers a prefilled link set (`focus`, `timing`, `website`) or `none`, never their values; `resumed_step` when a same-tab draft is restored), `waitlist_form_start` (once, on the first interaction; `step`, `step_name`), `waitlist_step_view` (once per step per page load) and `waitlist_step_complete` (on Continue, and on the final submit) with `step` 1–3 and `step_name` (`focus`, `business`, `contact`), so drop-off per step is `step_view` minus `step_complete` for each `step_name`. Validation failures emit `waitlist_validation_error` (`step`, `step_name`, `field_name` from a bounded allowlist). Then `waitlist_submit_attempt`, `waitlist_submit_success` (`focus_count`, 0-4, services only: the "Not sure yet" option counts as 0), and `waitlist_submit_error` (`reason` `non_ok_response` | `network_failure`, `status`). The two 2026-10-12 answers stay in the Formspree payload only: "Not sure yet" posts as `focus[]=not-sure` (exclusive with the services) and the "I don't have a website yet" box posts `no_website=yes` with an empty `link_website`; neither is sent to GA or Vercel as its own parameter. After Formspree accepts, `trackFormSubmission('waitlist', 'waitlist_page', { lead_type: 'waitlist', transaction_id: submissionId, conversionMode: 'immediate' })` emits `form_submit_success` and `generate_lead` (plus the Google Ads lead conversion) before navigation. `/waitlist/thank-you` does not mount a conversion tracker. The accepted submission's opaque `submission_id` is sent to Formspree and as the conversion `transaction_id`; it is preserved across retries and same-tab draft restoration. A second click after acceptance only retries navigation. The lead keeps its `lib/lead-values.ts` weight of `waitlist: 120`. Every waitlist CTA in page content ("Tell us about your business" since 2026-11-25) fires `cta_click` through `TrackedLink` (usually via `WaitlistButton` or `FinalCta` from `components/prism/*`) with `cta_text` set to the link's label (`"Tell us about your business"` from `WAITLIST_CTA`; older data carries the retired "Join the waitlist" label) and a `cta_location` such as `homepage hero`, `homepage final cta`, `pricing hero`, `pricing offers · Content`, `pricing offers · Ads`, `pricing offers · AEO`, `pricing final cta`, `websites hero`, `content final cta`, `ads hero`, `aeo hero`, `aeo inline cta`, `services core · Website`, `dental website hero`, or `footer`. The header pill, the Services menu card, and the phone bottom action bar fire `navigation` (`trackNavigation`, `link_text` `Header waitlist` / `Services menu waitlist` / `Mobile action bar`). `/waitlist/thank-you` links (social channels, refer a friend, see the work, wall of love, back to home) fire `cta_click` with `cta_location: "waitlist thank you"`. Vercel custom events map the eight waitlist events (`Waitlist Form Viewed`, `Waitlist Form Started`, `Waitlist Step Viewed`, `Waitlist Step Completed`, `Waitlist Validation Error`, `Waitlist Submit Attempted`, `Waitlist Submit Succeeded`, `Waitlist Submit Error`) in `lib/vercel-analytics.ts`, bound `step` to 1–3 (the length of `WAITLIST_STEP_IDS`), `step_name` to the known ids, and `focus_count` to 0-4, and allowlist `/waitlist` plus the `?focus=` variants as hub destinations. No names, emails, phones, URLs, or free text reach GA or Vercel.

Retired: the `${service}_intake_*` and `apply_*` funnels no longer fire because their routes 308-redirect to `/waitlist`.

### Retired: Service intake funnels (2026-09-06 to 2026-09-14)

The `${service}_intake_*` events and their Vercel mappings are gone with the intake routes. Their `lead-values.ts` entries (`website_intake` 180, `content_intake` 150, `ads_intake` 150) stay for historical events.

### Prism Grow for iPhone page (`/app`, 2026-11-09)

- `app_store_click` (`cta_location`: `prism app hero`, `prism app get started`)
  fires from `AppStoreButton` alongside the generic `cta_click` and
  `external_link_click`. It is the page's outcome; mark it a key event in GA4
  but do not import it into Ads as a primary conversion. Vercel:
  `App Store Clicked`.
- `app_demo_screen_select` (`demo_screen`: `summary` | `report` | `forms` |
  `search` | `ai` | `updates`, since 2026-11-13; before that `leads` and
  `visits` instead of `report` and `forms`; `select_method`: `tab` | `keyboard` | `screen`)
  fires only when a visitor changes the demo phone's screen themselves, never
  on the auto-advance. Vercel: `App Demo Screen Selected`.
- The QR code encodes `https://www.design-prism.com/app/get`
  (`PRISM_APP_QR_URL`), not the App Store URL. `app/app/get/route.ts` records
  a server-side Vercel Web Analytics event, `App QR Scanned`, and 307s to the
  App Store. It is not in GA4 (that would need a Measurement Protocol secret).
  Installs themselves are only visible in App Store Connect.

### AI crawler log (2026-11-09, widened 2026-11-18)

`proxy.ts` writes one structured line per page request from a crawler in
`lib/ai-crawlers.ts`. Answer-engine crawlers and live assistant fetchers
(GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot,
Claude-User, PerplexityBot, Perplexity-User, Meta-ExternalAgent,
Meta-ExternalFetcher, DuckAssistBot, MistralAI-User, Amazonbot, CCBot) log as
`ai_crawler_visit`; the search crawlers that feed AI answers without a
separate bot (Googlebot for AI Overviews, AI Mode, and Gemini; Bingbot for
Copilot; Applebot for Siri) log as `search_crawler_visit`:

```json
{"event":"ai_crawler_visit","bot":"GPTBot","path":"/aeo"}
{"event":"search_crawler_visit","bot":"Bingbot","path":"/aeo"}
```

Filter Vercel's runtime logs on `crawler_visit` for both, or on one event
name. Path only, no query string or IP. Matching is on the user agent, which
anyone can fake, so treat counts as directional. Google-Extended and
Applebot-Extended are robots.txt tokens, not user agents, so they never
appear. The Pro plan keeps runtime logs for one day; add a log drain if a
durable history is needed. Static assets and files the proxy matcher skips
are not logged, except `/ai-data.json`, which the matcher includes on purpose
so reads of the AI snapshot show up (`/llms.txt` was already covered).

### Social link-in-bio hubs (`/ig`, `/tiktok`, `/youtube`)

The shared hub (`components/social-link-hub.tsx`) is a noindex converter. Each of the four CTAs fires `cta_click` with:

- `cta_text`: `website` | `content` | `ads` | `aeo`
- `cta_location`: `{platform} landing actions` (`instagram landing actions`, `tiktok landing actions`, `youtube landing actions`)
- `platform`: `instagram` | `tiktok` | `youtube`
- `service`: `website` | `content` | `ads` | `aeo` (the `SOCIAL_HUB_SERVICES` allowlist in `lib/vercel-analytics.ts`)
- `destination`: `/waitlist` (the link is `/waitlist?focus=<service>`; the PII sanitizer strips query strings from `destination`, so `service` carries the focus)

The header profile link stays on `trackExternalLinkClick` with location `{platform} landing header`. Opening a CTA is a same-origin navigation to `/waitlist` with the focus pre-checked. `WaitlistForm` then emits `waitlist_form_view`, `_form_start`, `_submit_success`, and `form_submit_success` / `generate_lead` (after Formspree accepts, before navigation). First-touch UTMs and `landing_path` (for example `/ig`) persist through `lib/marketing-attribution.ts` and are attached to later events and Formspree payloads; hub links should not append `utm_*` themselves.



## Audit and measurement plan — 2026-09-12

Verified authenticated property: **Prism Website**, `508295014`, account
`371048828`, stream `12280177779`, measurement ID `G-P9VY77PRC0`, URL
`https://www.design-prism.com`.

### Verified live settings

- Public tag destinations: only `G-P9VY77PRC0` and `AW-11373090310`.
- Automatic history pageviews are absent from the compiled tag; manual route
  pageviews remain the owner.
- Admin custom event list is empty: the historic contact page-view-to-lead rule
  is no longer present.
- `generate_lead` and automatic `form_submit` are both key events. Remove the
  key-event designation from `form_submit`; keep it as diagnostic telemetry.
- Event retention: **2 months**; user retention: **14 months**, reset on new
  activity enabled. Proposed event retention: **14 months**, subject to approval.
- No custom dimensions registered at audit time (the ten below were registered
  later the same day; see "Since the audit"). Internal Traffic exclusion is **Testing**,
  not Active. Validate the matching rule before activating; excluded data cannot
  be recovered.
- No Search Console or BigQuery link configured at audit time (Search Console
  was linked later the same day).
- Stream email redaction is active; query-key redaction is inactive. First-party
  URL sanitizers now reject encoded email/phone campaign values and credentials.
  Automatic Google events do not pass through the first-party sanitizer.

### Local fixes at audit time (since deployed or superseded)

- Vercel tracked all Website/Content/Ads intake stages (since retired with the
  intake routes on 2026-09-14; the waitlist mappings replaced them).
- Scroll milestones reset per pathname. `page_engagement` uses visible time and
  flushes once at the first qualifying hide/pagehide/unmount. It does not measure
  the total across later resumes; use GA native engagement metrics for totals.
- Legacy redirect no longer emits unverified purchases.
- Public tag audit now fails when automatic `form_submit` is a key event, and
  no longer describes a public-tag-only pass as a complete Admin audit.

### Since the audit (checked 2026-11-09)

- The ten event-scoped dimensions in the table below are registered (dated
  2026-09-12) and the Search Console link exists (design-prism.com domain
  property, same date).
- Key events on the tag: `generate_lead`, `qualify_lead`, `close_convert_lead`,
  `purchase`. Nothing in this repo fires `qualify_lead` or
  `close_convert_lead`; they need the CRM follow-up below.
- Registered November 25, 2026 in GA4 Admin: the live waitlist parameters
  (`step_name`, `prefilled_focus`, `focus_count`) and the `/app` ones
  (`demo_screen`, `select_method`). Form starts and App Store clicks remain diagnostic
  events. The older Admin setup script also marks them as key events if run.
  The registered `step_id` and
  `funnel_step_id` belong to the retired intake forms.
- Not re-checked on 2026-11-09: event retention, the internal-traffic filter
  state, BigQuery.

### Proposed reporting definitions

Create these **event-scoped** dimensions, with the parameter as the stable key:

| Display name | Parameter | Purpose |
| --- | --- | --- |
| Form name | `form_name` | Compare service funnels |
| Form location | `form_location` | Separate placement/success surfaces |
| Lead type | `lead_type` | Accepted leads by flow |
| CTA text | `cta_text` | Compare calls to action |
| CTA location | `cta_location` | Compare placements |
| Destination host | `destination_host` | Booking/outbound destinations |
| Intake step | `step_id` | Step progression |
| Abandoned step | `funnel_step_id` | Abandonment diagnostics |
| Validation field | `field_name` | Find form friction without values |
| Error reason | `reason` | Bounded failure categories |

Create event-scoped metrics `elapsed_seconds` (seconds),
`time_on_page_seconds` (seconds), and `max_scroll_depth_percent` (standard).
Do not register transaction IDs, complete URLs, click IDs, or user-entered text
as custom dimensions. Registration is prospective, not a historical backfill.

### Decision report

Use GA sessions/users rather than summed custom event counts as denominators.
Report acquisition by session channel and landing page; landing-to-intake-start;
intake view/start/step/accepted submission by service; booking **clicks** separately
from confirmed bookings; and lead quality/revenue only from actual CRM/payment
outcomes. Break down by device and compare equal complete date windows.
Use Search Console clicks/impressions/CTR/position for search visibility and
Vercel Speed Insights for field performance. Tag owned campaign links consistently
with `utm_source`, `utm_medium`, `utm_campaign`, and placement `utm_content`;
never put UTMs on internal links or customer identifiers in campaign values.

Follow-ups requiring business/configuration choices: approved retention,
Search Console link, qualified/closed-lead CRM integration, intentional service
lead weights (Website 180 and Content/Ads 150 as configured upstream, not revenue),
confirmed-booking integration, and consent management. Current consent defaults
are granted globally and are not evidence of visitor consent. Do not activate
hashed customer-data sharing merely because helper code exists.

References: [GA SPA measurement](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications),
[custom definitions](https://support.google.com/analytics/answer/14240153),
[data retention](https://support.google.com/analytics/answer/7667196).


### Receipt reconciliation and first-touch referrers

Formspree's received submissions remain the durable source of truth, independently
of browser tracking. The waitlist sends an opaque `submission_id` with each
application and the same value as `transaction_id` on `generate_lead`. Retries
reuse the ID; Formspree does not promise idempotent POSTs, so repeated receipts
with that ID must be reviewed/deduplicated in the lead workflow. GA4 does not
automatically deduplicate arbitrary lead events by transaction ID. Keep these
IDs out of custom dimensions and never use email/phone as a receipt key.

For a read-only comparison, project exports from the same completed time window
and timezone into two JSON arrays (no names, emails, phones or free text):

- Receipt rows: `{ "submission_id": "waitlist-<uuid>", "classification": "accepted" }`.
  Classification defaults to `accepted`; explicitly label `spam`, `test` or
  `rejected` rows. Older receipts without IDs stay in an unidentified bucket.
- GA4 rows: `{ "event_name": "generate_lead", "transaction_id": "waitlist-<uuid>", "event_count": 1 }`.
  Count is a positive integer and defaults to one for event-level exports.

Run `pnpm analytics:reconcile-waitlist --submissions /private/receipts.json --events /private/events.json`.
It reports identified matches, duplicate IDs, missing events, events without
receipts and unidentified legacy records. Extra source fields are never printed.
Do not commit input exports. Missing GA4 events can reflect consent, blocking or
failed delivery; this report does not manufacture leads or infer a cause. It
does not fetch or modify either account, configure webhooks, or backfill history.

`first_touch_referrer_host` records only the original external HTTP(S) hostname
for Formspree attribution. Paths, query strings and fragments are not retained
in that field and it is not added to analytics events. It remains paired with
the first landing path and first-touch UTMs; a later campaign does not fill an
earlier empty first-touch source. Existing attribution entries without a
referrer remain unknown until expiry, rather than being backfilled from a later
visit. Latest campaign UTMs retain their existing behavior.

Verification: accepted/failed/network-failure/double-click/retry/draft-restore
form tests; direct/reloaded confirmation pages must emit no lead. Validate
browser network events separately from the public tag audit. Run reconciliation
on real account exports after deployment; local fixtures are not business data.
