# Form + Thank-You Flow

Prism handles every marketing form through Formspree plus client-side redirects. Use this doc any time you add a new form.

> **Waitlist funnel (2026-09-14).** Prism is fully booked. The only live sales form is `/waitlist` (see [Waitlist](#waitlist)). The intake, Growth Dashboard, contact, free-analysis, AEO, book-a-shoot, and AI brief flows are **retired**: their routes 308-redirect to `/waitlist` and their form components are deleted. The [retired flows](#retired-flows-308--waitlist) table keeps their Formspree ids for archive lookups; full historical contracts live in git history.

## Site review sample and capacity

`/waitlist?intent=review` displays a worked sample before asking for contact details. Individual requests are closed by default. When the owner has confirmed review capacity, the server setting `PRISM_SITE_REVIEWS_OPEN=true` enables the three-field form. The standard project application remains available on `/waitlist`.

Review requests use the existing waitlist Formspree endpoint, a distinct `form_key` and `intake_type` of `site_review`, and an opaque `review-<uuid>` receipt identifier reused on retry. An accepted response renders an inline confirmation. The three-step form sends `intake_type=project_application`. Route sales and diagnostic records by intent when reviewing exports. For local QA, intercept every Formspree POST. Test the closed default and the open setting independently.

## Waitlist

`components/forms/WaitlistForm.tsx` renders on `app/waitlist/page.tsx` (indexable, in the sitemap and `llms.txt`). Service pages, homepage offer cards, and the `/ig` `/tiktok` `/youtube` hubs link with `?focus=website|content|ads|aeo`, which pre-checks the matching focus card (`parseWaitlistFocus` in `lib/waitlist.ts`).

**Stepped flow (2026-09-15; page layout 2026-10-12; three steps since 2026-11-25).** From `lg` up the page has two columns: the left holds the `WaitlistStatus` pill, the headline ("tell us about your business."), one context line ("Prism is fully booked. Join the waitlist to work with us in <next month>."), "What happens next" (`components/waitlist/WaitlistNextSteps.tsx`), and `WaitlistProofStrip`; the right holds the form card (sticky on tall viewports). Below `lg` the form follows the header. The form is one client island with three steps from `WAITLIST_STEPS` in `lib/waitlist.ts`, each grouping one or two sections from `WAITLIST_SECTIONS` (every section a `fieldset` with an `sr-only` legend; a second section in a step gets its own small heading). Above the step title sits a named progress row: three spectrum segments labeled Focus, Business, Contact, with "Step x of 3" as its accessible label and `aria-current="step"` on the current one. Phones finish in three screens instead of five.

The first step paints immediately. Below `lg` the intake sentence replaces the duplicate status pill. The four service options use two columns from 360px, then a full-width “Not sure yet” option. Each checked service has its own band color and a check mark. Keep the underlying native checkboxes and label associations intact. The other two steps use a short entrance unless the visitor prefers reduced motion.

1. `focus` ("What should Prism help with?") holds two sections:
   - `focus`: AEO / Website Design / Content / Ads icon cards (the Website Design card was labeled "Website" until 2026-10-19; its value is still `website`, so Formspree submissions keep `focus[]=website`) (AEO since 2026-10-18 and listed first, in `WAITLIST_FOCUS_OPTIONS` order; multi-select, optional; each card's line is the service's `navDescription` from `lib/services.ts`), then an "or" divider and a "Not sure yet" card (2026-10-12) that submits `focus[]=not-sure` and is exclusive with the four services (picking it clears them and vice versa). Prefilled from `?focus=website|content|ads|aeo` (`?focus=not-sure` is ignored). No free-text "something else" field (removed 2026-09-15).
   - The `timing` section asks “When do you want to start?” and says “Choose one start time to continue” above five required radio options (`asap`, `1_3_months`, `3_6_months`, `6_plus_months`, `exploring`). The next intake month appears alongside the instruction. Continuing without a selection focuses the first radio and points visitors to “Just exploring” if they are unsure. Selecting an option shows its note from `WAITLIST_TIMING_NOTES`.
2. `business` ("Tell us about your business.") holds two sections:
   - `links`: a website field, with the social profile and "anything else" fields folded under "Add a social profile or another link" until opened (open automatically when either has a value); all three are `type="text"` with `inputMode="url"`, so bare domains such as `mysite.com` pass; at least one required (custom validity on `link_website`), unless the "I don't have a website yet" checkbox is checked (2026-10-12): it submits `no_website=yes`, disables and clears the website field (sent empty), and satisfies the step. Hint copy (`getWaitlistLinksHint`, the business step's hint) greets by first name when one is known (from a restored draft; contact details now come last) and explains what Prism checks for the chosen service.
   - `goals` ("What do you want to achieve?", hint "A sentence or two is plenty."): one textarea (required) with a focus-tailored placeholder (`getWaitlistGoalsPlaceholder`) and three one-tap starter chips (`getWaitlistGoalStarters`) for fast mobile completion.
3. `contact` ("How do we reach you?") holds the `about` section: first name, last name, email (required), phone (optional), with a focus-aware privacy note (`getWaitlistAboutHint`) and mobile keyboard hints (`autoCapitalize`, `autoCorrect`, `enterKeyHint`). Below the fields, a one-line recap of earlier answers (focus · timing · the first link, or "No website yet"; never the email being typed) sits above the submit button **Join the waitlist**, with an Edit link back to step 1. The step hint reads "Last step." plus the privacy note.

There is no separate review screen: each step is validated before advancing, the last step shows the compact summary, and a review page for short answers added a screen without adding confidence. Enter advances non-final steps (the form `onSubmit` intercepts), Back never loses answers, the first control of each step receives focus after a transition, and an `aria-live` region announces "Step x of 3. <title>". Transitions are opacity/transform only and disabled under `prefers-reduced-motion`. Answers and the current step persist in same-tab `sessionStorage` (`prism_waitlist_draft_v1`, 24h) so a refresh resumes; a fresh `?focus=` wins over a stored focus. On confirmed success, the form writes a short ephemeral receipt (`prism_waitlist_receipt_v1`, 1h, same-tab `sessionStorage` only, never in URLs or analytics) so `WaitlistThankYouPersonalization` on `/waitlist/thank-you` can greet the applicant by first name and surface a matching service guide pill while direct visits fall back cleanly to SSR copy. The draft is cleared on confirmed success.

Submission builds one `FormData` from the hidden ops fields on the form plus the in-memory answers (`focus[]` appended per value) and `appendAttributionToFormData`, then posts once to Formspree from the last step.

- Required payload fields:
  - `first_name`, `last_name`
  - `email`
  - at least one of `link_website`, `link_social`, `link_other` (enforced with `setCustomValidity` on `link_website`; the message is "Add at least one link, or check the box below"), unless `no_website=yes`
  - `goals` (textarea)
  - `start_timing` (select: `asap`, `1_3_months`, `3_6_months`, `6_plus_months`, `exploring`)
- Optional payload fields:
  - `phone`
  - `focus[]` (checkboxes `website`, `content`, `ads`, `aeo`, any number; or the single value `not-sure`)
  - `no_website` (`yes` only when the "I don't have a website yet" box is checked)
- Hidden metadata contract:
  - `_subject` = `New Prism waitlist application`
  - `form_name` = `waitlist`
  - `_gotcha` (honeypot)
  - `<FormspreeOpsFields formKey="waitlist">` (site, form_key, environment, `_codex_test`, page_path, referrer, `utm_*`)
  - `syncFormAttributionFields(form)` from `lib/marketing-attribution.ts` before the POST, so `landing_path`, first-touch UTMs, click ids, `submission_path`, `device_type`, and `timestamp` travel with the submission (for example `landing_path=/ig`)
- DOM analytics contract: `<form id="waitlist" name="waitlist">`
- Endpoint strategy:
  1. `NEXT_PUBLIC_WAITLIST_FORM_ENDPOINT`
  2. Fallback `https://formspree.io/f/xvkzkqqp`, the dedicated "Prism Waitlist" form in the Prism Formspree project (notifies `enzo@design-prism.com`), created 2026-10-07. Before that, waitlist entries shared the Contact form `xjkjbpdb`. `NEXT_PUBLIC_*` is inlined at build time, so an env override needs a redeploy.
- Success flow:
  - `fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })`
  - On `response.ok`: `trackEvent('waitlist_submit_success')`, `trackFormSubmission('waitlist', 'waitlist_page', { lead_type: 'waitlist', transaction_id: submissionId, conversionMode: 'immediate' })`, then `router.push('/waitlist/thank-you')`. The thank-you route is noindex and has no lead tracker; confirmed acceptance fires `generate_lead` before navigation (`lib/lead-values.ts` `waitlist: 120`).
  - Every waitlist payload includes an opaque `submission_id`, reused on retry and draft restoration. It joins the Formspree receipt to the lead event transaction ID; Formspree POST retries are not inherently idempotent.
  - On failure: inline `role="alert"` error, `waitlist_submit_error` with `reason` (`non_ok_response` | `network_failure`) and `status`, visitor stays on the form.
- Prefilled links (2026-11-18): `/waitlist?focus=aeo,website&timing=1_3_months&website=example.com`. `parseWaitlistPrefill` (`lib/waitlist.ts`) reads only `focus`, `timing` (a `start_timing` value), and `website` (a domain or http(s) URL up to 200 characters); `getWaitlistPrefillHref` builds them. Names, email, phone, and goals are never read from the URL. A prefilled link wins over an older same-tab draft for those answers; the visitor still walks every step and submits. GA and Vercel strip the query string, so the values never reach analytics. `ai-data.json` documents the params under `waitlist_form.prefill`.
- Analytics: `waitlist_form_view` (`prefilled_focus`, `prefilled_fields` = which of `focus,timing,website` came prefilled or `none`, `resumed_step` when a draft is restored), `waitlist_form_start` (first interaction, once; carries `step`/`step_name`), `waitlist_step_view` and `waitlist_step_complete` (`step` 1–3, `step_name` = `focus|business|contact` since 2026-11-25; the five-step ids `focus|timing|about|links|goals` appear only in older data), `waitlist_validation_error` (`step`, `step_name`, `field_name`), `waitlist_submit_attempt`, `waitlist_submit_success` (`focus_count`, 0-4, which counts services only, so "Not sure yet" counts as 0), `waitlist_submit_error`. No names, emails, phones, URLs, or free text are sent to GA or Vercel.
- Capacity copy lives in `CAPACITY_MESSAGE` (`lib/waitlist.ts`) and renders through `FinalCta`, the footer capacity card, the social hubs, and `/waitlist`; heroes show the `WaitlistStatus` pill (`components/prism/waitlist-status.tsx`). `/waitlist` pairs the one-line context sentence with "What happens next" (`components/waitlist/WaitlistNextSteps.tsx`) and `WaitlistProofStrip`; `/waitlist/thank-you` repeats the next steps as cards.
- Tests: `pnpm exec jest __tests__/components/WaitlistForm.test.tsx __tests__/website-cta-map.test.ts __tests__/waitlist-prefill.test.ts __tests__/pricing-model.test.ts`.

## Retired flows (308 → `/waitlist`)

| Route | Former form | Formspree form | Notes |
| --- | --- | --- | --- |
| `/website-intake`, `/content-intake`, `/ads-intake` | `WebsiteIntakeForm` (+ `hooks/use-intake-webmcp.ts`, also deleted) | `xrpzlkrd`, `mwlkrezj`, `mnpqgaya` | Redirect keeps the service as `?focus=` |
| `/get-started`, `/apply` | `GetStartedForm` | `mreroojo` / dashboard intake API | `/thank-you?source=apply` (`ApplySuccessTracker`) stays as a noindex landing target |
| `/contact` (+ `/contact-us`, `/hours`) | `ContactForm` | `xjkjbpdb` | Was the waitlist fallback until 2026-10-07 (now `xvkzkqqp`) |
| `/free-analysis`, `/analysis-thank-you` | `FreeAnalysisForm` | — | |
| `/aeo`, `/aeo-thank-you` | `AeoAssessmentForm` | `xldarokj` | Free AEO assessment (Feb 2026). Since 2026-10-18 `/aeo` is the AEO service page again (no form; CTAs go to `/waitlist?focus=aeo`); `/aeo-thank-you` stays deleted |
| `/book-a-shoot` (+ thank-you) | `BookAShootForm` | `xjkjkggn` | Dental photography pages now link the content waitlist |
| `/ai` | AI website brief | `xzdpoyer` | Now 308s to `/aeo` (2026-10-18) |
| `/founder-os/apply` (301 → `/content`) | `FounderOsApplicationForm` | `xkoalapv` | Retired before the waitlist |
| `$300` website order (pre-2026-07-27) | June 2026 website request form | `xpqebnbz` | Historical "Website Customer Request, 2026 June" submissions |

Do not delete the historical Formspree forms until their submissions are archived.

## Shared hook

`hooks/use-form-validation.ts` centralizes HTML5 validation and submission. It blocks repeat submissions synchronously while the first request is pending. Pass an `onValidSubmit` callback to run custom code (e.g., `fetch(form.action)` and `router.push('/thank-you')`).

```ts
const { handleSubmit, getError, isSubmitting } = useFormValidation({
  onValidSubmit: async (form) => {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
    })
    if (!response.ok) throw new Error('submission failed')
    router.push('/thank-you')
  },
})
```

## Existing forms

- `components/forms/WaitlistForm.tsx` (`/waitlist`; the only live sales form)
- `components/forms/ReferralForm.tsx` (`/refer`; $100-per-closed-referral program)
- Founder OS application form: deleted. `/founder-os/apply` 301-redirects to `/content`.
- `app/scholarship/ScholarshipPageClient.tsx`
- `app/models/client-page.tsx`
- `app/designs/wine-country-root-canal/client-page.tsx` (client design vote)

`GET` and `POST /api/store-email` are retired. Both return `410 Gone` with `Cache-Control: no-store` and do not parse, retain, or log email addresses. Use the supported Formspree flows instead.

## Adding a new form

1. Create a component under `components/forms/`.
2. Wire inputs to `useFormValidation({ onValidSubmit })` and call your Formspree endpoint via `fetch`.
3. On success, push to one of the thank-you routes.
4. Add your form component to the relevant route page.
5. Give the real `<form>` element a stable `id` and `name`. GA4 enhanced measurement uses those DOM attributes for `form_id` and `form_name`; hidden inputs alone are not enough.
6. Do not put `utm_*` parameters on internal thank-you redirects. If the thank-you page needs a mode marker, use `source=...` so real acquisition UTMs stay trustworthy.
7. Include the standard Formspree ops metadata from `components/forms/FormspreeOpsFields.tsx`:
   - Use `<FormspreeOpsFields formKey="...">` for regular `<form>` submissions.
   - Use `appendFormspreeOpsMetadata(formData, "...")` before imperative `FormData` posts.
   - Use `getFormspreeOpsMetadata("...")` when the endpoint expects JSON.
   - The helper adds `site`, `form_key`, `environment`, `_codex_test`, `page_path`, `referrer`, and `utm_*` fields. The `form_key` should match the Formspree ops registry and may differ from the user-facing `form_name`.
8. Use the right conversion mode:
   - Default pending mode for sales/business forms that redirect to a thank-you page with `LeadSuccessTracker`.
   - `conversionMode: "immediate"` after confirmed acceptance, including the waitlist before its redirect.
   - `sendGoogleAdsConversion: false` for scholarship, model, newsletter, community, or other non-sales submissions.

## `/website-design`: marketing page + waitlist handoff

The `/website-design` page (Website Design; `/websites` 308s here since
2026-10-19) has **no on-page form**. The old fullscreen
order dialog (`WebsiteOrderForm.tsx`), sticky `MobileOrderBar.tsx`, and Stripe
Payment Link flow (`lib/payment-links.ts`) stay deleted. Primary hero, work-rail, and
final CTAs say "Tell us about your business" (`WEBSITE_WAITLIST_CTA` →
`/waitlist?focus=website`) and the hero carries the `WaitlistStatus` pill. There is no booking CTA. The
noindex `/checkout/website/thank-you` route remains only as the landing target
for the legacy live Stripe link and no longer fires any purchase event.

## `/refer` referral form ($100 program)

- Component: `components/forms/ReferralForm.tsx`, rendered by `app/refer/page.tsx` (dark system; replaced the legacy light page + external Typeform).
- Offer: a flat `$100` referral payout, paid when the referred business becomes a paying Prism client for Website Design, Content, Ads, or AEO. Fine print lives on the page; keep "referral payout, not service pricing" framing so pricing-consistency context rules stay satisfied if legacy tokens ever reappear.
- Endpoint: `NEXT_PUBLIC_REFERRAL_FORM_ENDPOINT` ?? `https://formspree.io/f/meebpgaj` (dedicated referral form, wired 2026-07-02). Submissions carry `form_key=referral` / `_subject: "New referral — $100 program"`.
- Fields: `referrer_name`\*, `referrer_email`\*, `friend_name`\*, `friend_business`, `friend_contact`\* (email or phone, free text), `friend_need`, `note` + standard ops fields (`FormspreeOpsFields formKey="referral"`), `_gotcha` honeypot, hidden `form_name=referral`.
- Consent: `referral_permission=confirmed` is required before submission. The user-facing checkbox must state that the referrer has permission to share the friend's contact details and that Prism will use them only for referral follow-up.
- Success: in-page success state with a "Refer another friend" reset (keeps the referrer's name/email, clears the friend fields). No thank-you route.
- Analytics: `trackFormSubmission('referral', 'referral_form', { conversionMode: 'immediate', sendGoogleAdsConversion: false })` — referral payouts are not sales leads.
- Entry points: footer Company column plus `/referral` + `/referrals` + `/affiliate` redirects. The focused `/tiktok`, `/ig`, and `/youtube` hubs intentionally offer only the Website Design, Content, Ads, and AEO waitlist CTAs. The page intro carries the shared capacity line; the referral program is not a sales CTA and keeps working while Prism is at capacity.

## Thank-you pages

- `/waitlist/thank-you` ([`app/waitlist/thank-you/page.tsx`](../app/waitlist/thank-you/page.tsx)) — the live sales confirmation. Does not mount a lead tracker. The form fires the accepted lead before navigation, so direct visits and reloads never convert. Layout (2026-10-12): a check badge, the H1 "you're on the list.", the intake strip (`components/waitlist/WaitlistIntakeStrip.tsx`: this month "Fully booked", the next intake highlighted as "You're in line", then two upcoming months; months come from the visitor's clock via `getWaitlistIntakeMonth`, with no spot counts or countdowns) plus `CAPACITY_MESSAGE.intakeTail`, `WaitlistNextSteps layout="cards"` (received, in line for the <month> intake, we reach out by email), then a "stay close." bento: follow along (Instagram, YouTube, and TikTok from `components/waitlist/waitlist-social-channels.ts`, every URL and audience from `SOCIAL_PROOF` in `lib/proof-metrics.ts`), refer a friend ($100 when they become a client → `/refer`), see the work (`/case-studies`, three current-client screenshots), and wall of love (`/wall-of-love`, one consent-safe client quote), and a quiet "Back to home" link. Every link is tracked with location `waitlist thank you`. The footer hides its waitlist pill (`showWaitlistCta={false}`) and there is no `FinalCta`.
- `/thank-you` ([`app/thank-you/page.tsx`](../app/thank-you/page.tsx)) — legacy landing target. `?source=apply` still renders the apply state and mounts `ApplySuccessTracker` (fires only when a pending apply context exists, so direct visits never convert); other visits mount `LeadSuccessTracker`. `?source=website-build` is a leftover variant and must not promise a payment link.
- `/pricing/thank-you` ([`app/pricing/thank-you/page.tsx`](../app/pricing/thank-you/page.tsx)) — noindex leftover. Copy must not mention the retired growth sprint.
- `/checkout/website/thank-you` ([`app/checkout/website/thank-you/page.tsx`](../app/checkout/website/thank-you/page.tsx)) — legacy Stripe redirect landing page for the retired `$300` website order. It no longer mounts a purchase tracker (`PurchaseSuccessTracker` was deleted) because a public `session_id` is not payment proof; see [`analytics.md`](analytics.md#legacy-purchase-redirect).
- `/analysis-thank-you`, `/aeo-thank-you`, and `/book-a-shoot/thank-you` are deleted.

Each page is intentionally minimal.
These routes are noindex/no-follow and **not** blocked in `robots.txt` so search engines can read the meta noindex directive.

## Other tracked submission surfaces

### `/scholarship`

- Endpoint: `NEXT_PUBLIC_SCHOLARSHIP_FORM_ENDPOINT` or `https://formspree.io/f/mwpwwjek`
- DOM analytics contract: `<form id="scholarship_application" name="scholarship_application">`
- Success flow: client-side `fetch` with inline success copy.
- Validation: first name, last name, email, referral source, and project description must pass the shared `useFormValidation` flow before the Formspree payload is built. Errors focus the first invalid control and are linked with `aria-describedby`.
- Analytics: `trackFormSubmission("scholarship_application", "scholarship_form", { conversionMode: "immediate", sendGoogleAdsConversion: false })`.

### `/models`

- Endpoint: `https://formspree.io/f/mrbyvoqo`
- DOM analytics contract: `<form id="model_application" name="model_application">`
- Success flow: client-side `fetch` with inline success copy.
- Validation: name, city/state, preferred contact method, and the conditional email or mobile field must pass the shared `useFormValidation` flow before submission. Mobile numbers use a US phone pattern; errors focus the first invalid control and are announced.
- Analytics: `trackFormSubmission("model_application", "models_form", { conversionMode: "immediate", sendGoogleAdsConversion: false })`.

### Wine Country design vote

- Endpoint: `https://formspree.io/f/mldayroq`
- The submit button locks while the request is pending so a single interaction cannot create duplicate votes.
- Validation and network failures use different, accurate live error messages.

## FAQ / Troubleshooting

- **Still seeing Formspree’s stock page?** Make sure `fetch` sends `Accept: application/json` and you aren’t calling `form.submit()` directly.
- **Need different CTAs on thank-you pages?** Update the respective route page; no other files depend on that markup.
