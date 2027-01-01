'use client'

import { track as trackVercel } from '@vercel/analytics'

import {
  GA_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  GOOGLE_ADS_LEAD_CONVERSION_SEND_TO,
  GOOGLE_ADS_PURCHASE_CONVERSION_SEND_TO,
  IS_ANALYTICS_ENABLED,
  isAnalyticsReportingHost,
} from '@/lib/constants'
import { trackHotjarMilestone } from '@/lib/hotjar'
import { isInternalTraffic } from '@/lib/internal-traffic'
import { resolveLeadValue } from '@/lib/lead-values'
import { getAttributionContext } from '@/lib/marketing-attribution'
import { buildVercelCustomEvent } from '@/lib/vercel-analytics'
import {
  addBreadcrumb,
  captureErrorWithContext,
  isSentryInitialized,
} from './sentry-helpers'

declare global {
  interface Window {
    dataLayer?: any[]
    gtag?: (...args: any[]) => void
    rewardful?: (...args: any[]) => void
    __PRISM_LAST_PAGEVIEW?: {
      path: string
      timestamp: number
    }
  }
}

type AttributionEventContext = {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  landing_path?: string
  first_touch_source?: string
  first_touch_medium?: string
  first_touch_campaign?: string
}

export type LeadConversionContext = {
  form_name?: string
  form_location?: string
  lead_type?: string
  lead_source?: string
  value?: number
  currency?: string
  service_count?: number
  primary_goal?: string
  has_website?: string
  budget?: string
  timeline?: string
  elapsed_seconds?: number
  /**
   * Stable per-submission id (e.g. the PRISM-XXXX order reference). Google Ads
   * de-duplicates conversions that share a transaction id, so a retried submit
   * or a refreshed thank-you page cannot double-count one lead.
   */
  transaction_id?: string
}

export type PurchaseContext = {
  /** Required. Ads and GA4 both de-duplicate on this. */
  transaction_id: string
  value: number
  currency?: string
  item_id?: string
  item_name?: string
}

export type EnhancedConversionIdentifiers = {
  email?: string
  phone?: string
}

type FormSubmissionOptions = Omit<
  LeadConversionContext,
  'form_name' | 'form_location'
> & {
  conversionMode?: 'pending' | 'immediate' | 'none'
  sendGoogleAdsConversion?: boolean
}

type LeadTrackingOptions = {
  sendGoogleAdsConversion?: boolean
}

type TrackEventOptions = {
  /**
   * Structured (non-scalar) GA4 params merged in AFTER the PII sanitizer runs,
   * because the sanitizer only understands strings, numbers and booleans and
   * silently drops arrays like GA4's ecommerce `items`.
   *
   * Only ever pass values the CALLER constructs from known-safe literals.
   * Never route user input, form fields, or URL params through here — those
   * must go through `params` so they get sanitized.
   */
  structuredParams?: Record<string, unknown>
}

type PageViewOptions = {
  previousPath?: string | null
  previousUrl?: string | null
}

const PENDING_LEAD_CONTEXT_STORAGE_KEY = 'prism_pending_lead_context_v1'
const PENDING_LEAD_CONTEXT_TTL_MS = 30 * 60 * 1000
const SAFE_MARKETING_PARAM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const
const FORBIDDEN_ANALYTICS_PARAM_KEYS = new Set([
  'additional_context',
  'email',
  'email_address',
  'email_hash',
  'error_message',
  'event_time',
  'fbclid',
  'first_name',
  'first_touch_at',
  'full_name',
  'gclid',
  'href',
  'last_name',
  'message',
  'mobile',
  'msclkid',
  'name',
  'notes',
  'phone',
  'project',
  'project_description',
  'referrer',
  'review_link',
  'tel',
  'timestamp',
  'url',
  'website',
])
const RAW_URL_PARAM_KEYS = new Set([
  'destination_url',
  'link_url',
  'previous_url',
  'source_url',
])
const SAFE_URL_PARAM_KEYS = new Set(['page_location', 'page_referrer'])
/**
 * Opaque machine-generated identifiers (Stripe checkout session ids, PRISM-XXXX
 * order references). They carry no personal data, but a long digit run inside
 * one can trip the phone-number heuristic below and get the param silently
 * dropped — which would break Ads conversion de-duplication.
 *
 * These keys skip the heuristics but NOT validation: `transaction_id` is
 * partly URL-derived, so it is charset-restricted instead. Without that, a
 * crafted `?session_id=someone@example.com` would carry a raw email straight
 * into GA4 — the very thing FORBIDDEN_ANALYTICS_PARAM_KEYS exists to stop.
 */
const OPAQUE_ID_PARAM_KEYS = new Set(['transaction_id', 'item_id'])
const OPAQUE_ID_PATTERN = /^[A-Za-z0-9_-]{1,160}$/

function getGtag() {
  if (typeof window === 'undefined' || !IS_ANALYTICS_ENABLED) return null

  // Single chokepoint for every hit this module sends. A local production
  // build (`pnpm build && pnpm start`) satisfies the build-time env gate, so
  // without this the live property collects localhost traffic. See
  // isAnalyticsReportingHost.
  if (!isAnalyticsReportingHost()) return null
  // The team's own browsers opt out with ?internal=1 (lib/internal-traffic).
  if (isInternalTraffic()) return null

  if (typeof window.gtag === 'function') return window.gtag

  // Use the Google tag command queue format, including when the script is
  // slow or blocked. Queue safe defaults before either destination can read
  // the browser URL for automatic measurement.
  window.dataLayer = window.dataLayer || []
  const gtag: NonNullable<Window['gtag']> = function () {
    window.dataLayer?.push(arguments)
  }
  window.gtag = gtag
  // Existing global Consent Mode defaults. See docs/analytics.md step 8.
  gtag('consent', 'default', {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
  })
  gtag('js', new Date())
  gtag('set', {
    page_location: getSafePageLocation(),
    page_referrer: getSafeAnalyticsUrl(document.referrer) ?? '',
  })
  gtag('config', GA_MEASUREMENT_ID, { send_page_view: false })
  gtag('config', GOOGLE_ADS_ID)

  const loader = document.createElement('script')
  loader.id = 'ga-loader'
  loader.async = true
  loader.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.appendChild(loader)
  return gtag
}

function compactAnalyticsParams(params: Record<string, any>) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  )
}

// Query values are decoded by URLSearchParams. Validate that value, not the
// encoded URL where %40 can conceal an email address.
function isSafeMarketingValue(value: string) {
  let decoded = value
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const next = decodeURIComponent(decoded)
      if (next === decoded) break
      decoded = next
    } catch {
      return false
    }
  }
  return (
    decoded.trim().length > 0 &&
    decoded.length <= 160 &&
    !/%[0-9a-f]{2}/i.test(decoded) &&
    !looksLikeEmail(decoded) &&
    !looksLikePhone(decoded) &&
    !/[\x00-\x1f\x7f]/.test(decoded) &&
    !/https?:\/\//i.test(decoded)
  )
}

function getSafeSearchParams(searchParams: URLSearchParams) {
  const safeParams = new URLSearchParams()

  for (const key of SAFE_MARKETING_PARAM_KEYS) {
    const value = searchParams.get(key)
    if (value && isSafeMarketingValue(value)) safeParams.set(key, value.trim())
  }

  return safeParams
}

function getSafeAnalyticsUrl(url: string, base?: string) {
  try {
    const parsed = new URL(url, base)
    if (!['http:', 'https:'].includes(parsed.protocol)) return undefined
    if (!isSafeMarketingValue(parsed.pathname)) parsed.pathname = '/'
    parsed.username = ''
    parsed.password = ''
    parsed.search = getSafeSearchParams(parsed.searchParams).toString()
    parsed.hash = ''
    return parsed.toString()
  } catch {
    return undefined
  }
}

function getSafePageLocation() {
  if (typeof window === 'undefined') return undefined
  return getSafeAnalyticsUrl(window.location.href)
}

function sanitizePathValue(value: string) {
  try {
    const parsed = new URL(value, window.location.origin)
    const safeSearch = getSafeSearchParams(parsed.searchParams).toString()
    return `${parsed.pathname}${safeSearch ? `?${safeSearch}` : ''}`
  } catch {
    const [pathWithoutHash] = value.split('#')
    const [basePath, rawSearch = ''] = pathWithoutHash.split('?')
    const safeSearch = getSafeSearchParams(
      new URLSearchParams(rawSearch),
    ).toString()
    return safeSearch ? `${basePath}?${safeSearch}` : basePath
  }
}

function looksLikeEmail(value: string) {
  return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value)
}

function looksLikePhone(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 10 && /(?:\+?\d[\d\s().-]{8,}\d)/.test(value)
}

function sanitizeDestinationValue(value: string) {
  if (value.startsWith('/')) return sanitizePathValue(value)

  try {
    const parsed = new URL(value)
    return parsed.hostname
  } catch {
    return value
  }
}

function sanitizeAnalyticsParamValue(key: string, value: unknown) {
  const lowerKey = key.toLowerCase()

  if (
    FORBIDDEN_ANALYTICS_PARAM_KEYS.has(lowerKey) ||
    RAW_URL_PARAM_KEYS.has(lowerKey)
  ) {
    return undefined
  }

  if (value === undefined || value === null || value === '') return undefined

  if (typeof value === 'number')
    return Number.isFinite(value) ? value : undefined
  if (typeof value === 'boolean') return value

  if (typeof value !== 'string') return undefined

  const trimmed = value.trim()
  if (!trimmed) return undefined

  if (OPAQUE_ID_PARAM_KEYS.has(lowerKey)) {
    return OPAQUE_ID_PATTERN.test(trimmed) ? trimmed : undefined
  }

  if (SAFE_URL_PARAM_KEYS.has(lowerKey)) {
    return getSafeAnalyticsUrl(trimmed)
  }

  if (
    (lowerKey.endsWith('_path') || lowerKey === 'destination') &&
    trimmed.startsWith('/') &&
    !isSafeMarketingValue(trimmed.split(/[?#]/, 1)[0])
  ) return undefined
  if (looksLikeEmail(trimmed) || looksLikePhone(trimmed)) return undefined
  if (
    (lowerKey.startsWith('utm_') || lowerKey.startsWith('first_touch_')) &&
    !isSafeMarketingValue(trimmed)
  )
    return undefined

  if (lowerKey === 'page_path' || lowerKey === 'destination') {
    return sanitizeDestinationValue(trimmed)
  }

  if (/^https?:\/\//i.test(trimmed)) return undefined

  if (trimmed.length > 160) return undefined

  return trimmed
}

function sanitizeAnalyticsParams(params: Record<string, any>) {
  return Object.fromEntries(
    Object.entries(params)
      .map(([key, value]) => [key, sanitizeAnalyticsParamValue(key, value)])
      .filter(
        ([, value]) => value !== undefined && value !== null && value !== '',
      ),
  )
}

function getAnalyticsAttributionContext(): AttributionEventContext {
  const attribution = getAttributionContext()

  return compactAnalyticsParams({
    utm_source: attribution.utm_source,
    utm_medium: attribution.utm_medium,
    utm_campaign: attribution.utm_campaign,
    utm_content: attribution.utm_content,
    utm_term: attribution.utm_term,
    landing_path: attribution.landing_path,
    first_touch_source: attribution.first_touch_source,
    first_touch_medium: attribution.first_touch_medium,
    first_touch_campaign: attribution.first_touch_campaign,
  })
}

function getExternalDestinationContext(url: string) {
  try {
    const parsed = new URL(url)
    return compactAnalyticsParams({
      destination_host: parsed.hostname,
    })
  } catch {
    return compactAnalyticsParams({
      destination_host: undefined,
    })
  }
}

function isExternalHttpUrl(url: string) {
  if (typeof window === 'undefined') return /^https?:\/\//i.test(url)

  try {
    const parsed = new URL(url, window.location.origin)
    return (
      parsed.protocol.startsWith('http') &&
      parsed.origin !== window.location.origin
    )
  } catch {
    return false
  }
}

function isBookingUrl(url: string) {
  try {
    const parsed = new URL(
      url,
      typeof window !== 'undefined' ? window.location.origin : undefined,
    )
    return /(^|\.)calendar\.notion\.so$|(^|\.)calendly\.com$/.test(
      parsed.hostname,
    )
  } catch {
    return false
  }
}

function hasBookingIntent(value: string) {
  return /\b(book|booking|call|demo|kickoff|meeting|schedule)\b/i.test(value)
}

// Custom event types
export type EventType =
  | 'page_view'
  | 'showreel_open'
  | 'showreel_play'
  | 'showreel_chapter'
  | 'showreel_complete'
  | 'work_project_select'
  | 'form_submit_success'
  | 'apply_form_view'
  | 'apply_form_start'
  | 'apply_question_view'
  | 'apply_question_complete'
  | 'apply_question_skip'
  | 'apply_review_view'
  | 'apply_validation_error'
  | 'apply_step_1_complete'
  | 'apply_step_2_complete'
  | 'apply_submit_attempt'
  | 'apply_submit'
  | 'apply_submit_success'
  | 'apply_success'
  | 'apply_error'
  | 'apply_abandon_step_1'
  | 'apply_abandon_step_2'
  | 'apply_budget_selected'
  | 'apply_service_selected'
  | 'apply_early_email_capture'
  // The flat-$300 order funnel (components/forms/WebsiteOrderForm). These
  // replaced the retired `website_build_*` estimator events.
  | 'website_order_started'
  | 'website_order_step_completed'
  | 'website_order_submitted'
  | 'website_order_begin_checkout'
  // Waitlist funnel (2026-09-14): the single live sales form at /waitlist.
  | 'waitlist_form_view'
  | 'waitlist_form_start'
  | 'waitlist_step_view'
  | 'waitlist_step_complete'
  | 'waitlist_validation_error'
  | 'waitlist_submit_attempt'
  | 'site_review_start'
  | 'site_review_received'
  | 'site_review_error'
  | 'waitlist_submit_success'
  | 'waitlist_submit_error'
  // Retired Website/Content/Ads intake funnel; routes now 308 to /waitlist.
  | `${'website' | 'content' | 'ads'}_intake_${'form_view' | 'form_start' | 'step_view' | 'step_complete' | 'option_select' | 'validation_error' | 'submit_attempt' | 'submit_success' | 'submit_error' | 'source_select' | 'booking_click' | 'abandon' | 'agent_prepare'}`
  | 'founder_os_application_start'
  | 'founder_os_application_validation_error'
  | 'founder_os_application_submit_attempt'
  | 'founder_os_application_submit_success'
  | 'founder_os_application_submit_error'
  | 'contact_request'
  | 'service_view'
  | 'cta_click'
  | 'navigation'
  | 'industry_tab_select'
  | 'case_study_link_click'
  | 'client_showcase_interaction'
  | 'benefits_slideshow_interaction'
  | 'service_card_click'
  | 'search_params_change'
  | 'page_engagement'
  | 'file_download'
  | 'external_link_click'
  // /app: the install action and manual screen changes in the demo phone.
  | 'app_store_click'
  | 'app_demo_screen_select'
  | 'book_call_click'
  | 'contact_action_click'
  | 'video_interaction'
  | 'error'
  | 'scroll_milestone'
  | 'user_preference'
  | 'skool_email_submission'
  | 'generate_lead'
  // GA4 recommended ecommerce event. Marked as a Key Event on the property.
  | 'purchase'

function canUseSessionStorage() {
  return typeof window !== 'undefined' && 'sessionStorage' in window
}

function readStoredLeadContext():
  | (LeadConversionContext & {
      savedAt: number
    })
  | null {
  if (!canUseSessionStorage()) return null

  try {
    const raw = window.sessionStorage.getItem(PENDING_LEAD_CONTEXT_STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as LeadConversionContext & {
      savedAt?: number
    }
    if (
      !parsed.savedAt ||
      Date.now() - parsed.savedAt > PENDING_LEAD_CONTEXT_TTL_MS
    ) {
      window.sessionStorage.removeItem(PENDING_LEAD_CONTEXT_STORAGE_KEY)
      return null
    }

    return {
      ...parsed,
      savedAt: parsed.savedAt,
    }
  } catch {
    return null
  }
}

export function storePendingLeadConversion(context: LeadConversionContext) {
  if (!canUseSessionStorage()) return

  try {
    window.sessionStorage.setItem(
      PENDING_LEAD_CONTEXT_STORAGE_KEY,
      JSON.stringify({
        ...context,
        savedAt: Date.now(),
      }),
    )
  } catch {
    // no-op
  }
}

export function consumePendingLeadConversion(): LeadConversionContext | null {
  const stored = readStoredLeadContext()
  if (!stored || !canUseSessionStorage()) {
    return stored
  }

  window.sessionStorage.removeItem(PENDING_LEAD_CONTEXT_STORAGE_KEY)
  const { savedAt: _savedAt, ...context } = stored
  return context
}

export const storePendingApplyLeadContext = storePendingLeadConversion
export const consumePendingApplyLeadContext = consumePendingLeadConversion

export function getDefaultLeadSource() {
  const attribution = getAttributionContext()

  return attribution.utm_source || attribution.first_touch_source || undefined
}

function getLeadConversionParams(context: LeadConversionContext) {
  const leadSource = context.lead_source || getDefaultLeadSource()
  const leadType = context.lead_type || context.form_name

  // The resolved fields go AFTER the spread on purpose. When they sat before
  // it, a caller passing an explicit `{ value: undefined }` overwrote the
  // resolved default with undefined, and compactAnalyticsParams then dropped
  // the param entirely — sending an Ads conversion with no value at all.
  return compactAnalyticsParams({
    ...context,
    currency: context.currency || 'USD',
    value: context.value ?? resolveLeadValue(leadType),
    lead_type: leadType,
    lead_source: leadSource,
  })
}

export function trackGoogleAdsLeadConversion(
  context: LeadConversionContext = {},
) {
  if (typeof window === 'undefined' || !IS_ANALYTICS_ENABLED) {
    return
  }

  const params = getLeadConversionParams(context)

  try {
    // Same guard as trackPurchase: this is a DIRECT gtag call that never
    // passes through sanitizeAnalyticsParams, so an unvouchable transaction id
    // would reach Google Ads raw. Today every caller passes a generated
    // PRISM-XXXX reference, but the guard is what keeps that true.
    const transactionId =
      typeof params.transaction_id === 'string' &&
      OPAQUE_ID_PATTERN.test(params.transaction_id)
        ? params.transaction_id
        : undefined

    getGtag()?.(
      'event',
      'conversion',
      compactAnalyticsParams({
        send_to: GOOGLE_ADS_LEAD_CONVERSION_SEND_TO,
        value: params.value,
        currency: params.currency,
        transaction_id: transactionId,
      }),
    )
  } catch (error) {
    console.error(
      '[Analytics] Error tracking Google Ads lead conversion:',
      error,
    )
  }
}

export function trackLeadConversion(
  context: LeadConversionContext,
  options: LeadTrackingOptions = {},
) {
  const params = getLeadConversionParams(context)

  trackEvent('generate_lead', params)

  if (options.sendGoogleAdsConversion !== false) {
    trackGoogleAdsLeadConversion(params)
  }
}

const RECORDED_PURCHASES_STORAGE_KEY = 'prism_recorded_purchases_v1'
const RECORDED_PURCHASES_LIMIT = 50

function readRecordedPurchases(): string[] {
  if (typeof window === 'undefined' || !('localStorage' in window)) return []

  try {
    const raw = window.localStorage.getItem(RECORDED_PURCHASES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

/**
 * A redirect-based purchase confirmation can be reloaded, bookmarked, or opened
 * twice. localStorage (not sessionStorage) because the buyer lands in the
 * Stripe tab, and may well revisit the URL in another tab or another day.
 */
function hasRecordedPurchase(transactionId: string) {
  return readRecordedPurchases().includes(transactionId)
}

function recordPurchase(transactionId: string) {
  if (typeof window === 'undefined' || !('localStorage' in window)) return

  try {
    const next = [...readRecordedPurchases(), transactionId].slice(
      -RECORDED_PURCHASES_LIMIT,
    )
    window.localStorage.setItem(
      RECORDED_PURCHASES_STORAGE_KEY,
      JSON.stringify(next),
    )
  } catch {
    // Private mode / storage disabled: fall through and accept the (rare)
    // risk of a duplicate rather than losing the conversion entirely.
  }
}

const ITEM_VALUE_PATTERN = /^[A-Za-z0-9 ._'&-]{1,80}$/

/** Conservative allowlist for ecommerce item fields that bypass the sanitizer. */
function sanitizeItemValue(value: string | undefined, fallback: string) {
  const trimmed = value?.trim()
  if (!trimmed) return fallback
  if (looksLikeEmail(trimmed) || looksLikePhone(trimmed)) return fallback
  return ITEM_VALUE_PATTERN.test(trimmed) ? trimmed : fallback
}

const ADS_TRANSACTION_ID_MAX_LENGTH = 64

/**
 * Google Ads caps transaction ids at 64 characters, but a Stripe Checkout
 * Session id is 66 (`cs_live_` + 58). Left as-is it can be truncated or
 * rejected, silently breaking the de-duplication it exists to provide.
 * Dropping the fixed `cs_live_`/`cs_test_` prefix keeps the id unique and
 * deterministic while fitting the limit. GA4 is unaffected (100-char limit),
 * so it keeps the full id.
 */
function toAdsTransactionId(transactionId: string) {
  const withoutPrefix = transactionId.replace(/^cs_(live|test)_/, '')
  return withoutPrefix.slice(0, ADS_TRANSACTION_ID_MAX_LENGTH)
}

/**
 * Track a completed purchase in GA4 and (when configured) Google Ads.
 *
 * Fires at most once per `transaction_id`. Returns true when the purchase was
 * recorded, false when it was suppressed as a duplicate or was missing an id.
 *
 * NOTE: this is a client-side, redirect-triggered signal — it fires when the
 * buyer reaches the confirmation URL, which is a proxy for payment, not proof
 * of it. A Stripe webhook feeding the GA4 Measurement Protocol is the
 * ad-blocker-proof upgrade; see docs/analytics.md.
 */
export function trackPurchase(context: PurchaseContext): boolean {
  if (typeof window === 'undefined') return false

  const transactionId = context.transaction_id?.trim()
  if (!transactionId) return false

  // Validate here, not just in the GA4 sanitizer: the Google Ads conversion
  // below is a DIRECT gtag call that never passes through
  // sanitizeAnalyticsParams, so a URL-supplied `?session_id=someone@example.com`
  // would otherwise reach Ads as a raw email. A transaction id we cannot vouch
  // for is also a transaction id we cannot de-duplicate on, so refuse outright.
  if (!OPAQUE_ID_PATTERN.test(transactionId)) return false

  if (hasRecordedPurchase(transactionId)) return false

  recordPurchase(transactionId)

  const currency = context.currency || 'USD'
  // Sanitized here rather than trusted: these end up inside `items`, which is
  // merged AFTER the sanitizer (see TrackEventOptions), so anything unsafe
  // would pass straight through. Callers hardcode them today; this keeps that
  // from silently becoming untrue.
  const itemId = sanitizeItemValue(context.item_id, 'website')
  const itemName = sanitizeItemValue(context.item_name, 'Website by Prism')

  trackEvent(
    'purchase',
    {
      transaction_id: transactionId,
      value: context.value,
      currency,
      item_id: itemId,
      item_name: itemName,
    },
    {
      structuredParams: {
        items: [
          {
            item_id: itemId,
            item_name: itemName,
            price: context.value,
            quantity: 1,
          },
        ],
      },
    },
  )

  if (IS_ANALYTICS_ENABLED && GOOGLE_ADS_PURCHASE_CONVERSION_SEND_TO) {
    try {
      getGtag()?.('event', 'conversion', {
        send_to: GOOGLE_ADS_PURCHASE_CONVERSION_SEND_TO,
        value: context.value,
        currency,
        transaction_id: toAdsTransactionId(transactionId),
      })
    } catch (error) {
      console.error('[Analytics] Error tracking Google Ads purchase:', error)
    }
  }

  return true
}

function normalizeEmailForHashing(email: string): string | null {
  const trimmed = email.trim().toLowerCase()
  const [local, domain] = trimmed.split('@')
  if (!local || !domain || domain.indexOf('.') === -1) return null

  // Google's documented normalization: Gmail ignores dots and +suffixes, so
  // hashing the raw string would miss matches for the same real person.
  // Only the username is modified — Google's worked example keeps the domain
  // as-is (janedoe@googlemail.com), so rewriting it to gmail.com would produce
  // a hash Google never matches.
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const base = local.split('+')[0].replace(/\./g, '')
    return base ? `${base}@${domain}` : null
  }

  return trimmed
}

function normalizePhoneForHashing(phone: string): string | null {
  const trimmed = phone.trim()
  const digits = trimmed.replace(/\D/g, '')

  // E.164 or nothing — a wrongly-guessed country code hashes to a value that
  // matches no one, which is worse than sending no phone signal at all.
  if (trimmed.startsWith('+') && digits.length >= 8) return `+${digits}`
  if (digits.length === 10) return `+1${digits}` // US-focused traffic
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`

  return null
}

async function sha256Hex(value: string): Promise<string | null> {
  const subtle = globalThis.crypto?.subtle
  if (!subtle || typeof TextEncoder === 'undefined') return null

  try {
    const digest = await subtle.digest(
      'SHA-256',
      new TextEncoder().encode(value),
    )
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  } catch {
    return null
  }
}

const ENHANCED_CONVERSION_STORAGE_KEY = 'prism_ec_user_data_v1'
/**
 * Short by design. It only has to survive one checkout round trip, and a
 * hashed identifier should not linger in storage longer than it is useful.
 */
const ENHANCED_CONVERSION_TTL_MS = 6 * 60 * 60 * 1000

/**
 * Persist the HASHED identifiers so the purchase conversion can reuse them.
 *
 * `gtag('set', 'user_data', ...)` is page-scoped in-memory state, and the
 * buyer reaches /checkout/website/thank-you as a fresh document after a
 * cross-origin Stripe redirect. Without this the highest-value conversion on
 * the site — the purchase — would fire with no user_data at all.
 *
 * Only digests are stored; the raw email never touches storage.
 */
function storeEnhancedConversionUserData(userData: Record<string, string>) {
  if (typeof window === 'undefined' || !('localStorage' in window)) return

  try {
    window.localStorage.setItem(
      ENHANCED_CONVERSION_STORAGE_KEY,
      JSON.stringify({ userData, savedAt: Date.now() }),
    )
  } catch {
    // Storage unavailable: enhanced conversions degrade, nothing else breaks.
  }
}

function readStoredEnhancedConversionUserData(): Record<string, string> | null {
  if (typeof window === 'undefined' || !('localStorage' in window)) return null

  try {
    const raw = window.localStorage.getItem(ENHANCED_CONVERSION_STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as {
      userData?: Record<string, string>
      savedAt?: number
    }

    if (
      typeof parsed?.savedAt !== 'number' ||
      !Number.isFinite(parsed.savedAt) ||
      Date.now() - parsed.savedAt > ENHANCED_CONVERSION_TTL_MS ||
      !parsed.userData ||
      typeof parsed.userData !== 'object'
    ) {
      window.localStorage.removeItem(ENHANCED_CONVERSION_STORAGE_KEY)
      return null
    }

    const entries = Object.entries(parsed.userData).filter(
      ([key, value]) =>
        typeof value === 'string' &&
        /^[a-f0-9]{64}$/.test(value) &&
        (key === 'sha256_email_address' || key === 'sha256_phone_number'),
    )

    return entries.length > 0 ? Object.fromEntries(entries) : null
  } catch {
    return null
  }
}

/**
 * Drop the stored hashes once they have been used.
 *
 * Without this they linger for the full TTL and can attach to the WRONG
 * person: someone starts the order form and abandons, then within six hours a
 * different buyer on the same browser pays through a standalone Payment Link
 * and lands on the confirmation page — and would inherit the first person's
 * email hash.
 */
export function clearStoredEnhancedConversionUserData() {
  if (typeof window === 'undefined' || !('localStorage' in window)) return

  try {
    window.localStorage.removeItem(ENHANCED_CONVERSION_STORAGE_KEY)
  } catch {
    // no-op
  }
}

/**
 * Re-apply previously hashed identifiers on a later page load. Used by the
 * post-Stripe purchase confirmation, which has no access to the raw email.
 */
export function applyStoredEnhancedConversionUserData(): boolean {
  if (typeof window === 'undefined' || !IS_ANALYTICS_ENABLED) return false

  const userData = readStoredEnhancedConversionUserData()
  if (!userData) return false

  try {
    getGtag()?.('set', 'user_data', userData)
    return true
  } catch (error) {
    console.error(
      '[Analytics] Error re-applying enhanced conversion data:',
      error,
    )
    return false
  }
}

/**
 * Attach hashed first-party identifiers for Google Ads enhanced conversions.
 *
 * Only SHA-256 digests ever leave the browser — the raw email and phone are
 * normalized, hashed, and discarded here, never logged, and never passed
 * through `trackEvent`. (The digests themselves do reach every configured
 * gtag destination, GA4 included; that is how `set` works and is why only
 * hashes are used.) Call this immediately before the conversion fires so gtag
 * has user_data set when the hit goes out — `set` applies to SUBSEQUENT
 * events, so ordering is load-bearing.
 *
 * Requires enhanced conversions for WEB to be enabled on the conversion action
 * (and the customer data terms accepted) in Google Ads; without that the data
 * is simply ignored. Resolves silently on any failure — a conversion must
 * never be lost because hashing was unavailable (crypto.subtle needs a secure
 * context).
 */
export async function setEnhancedConversionUserData(
  identifiers: EnhancedConversionIdentifiers,
): Promise<void> {
  if (typeof window === 'undefined' || !IS_ANALYTICS_ENABLED) return

  const userData: Record<string, string> = {}

  const email = identifiers.email
    ? normalizeEmailForHashing(identifiers.email)
    : null
  if (email) {
    const hashed = await sha256Hex(email)
    if (hashed) userData.sha256_email_address = hashed
  }

  const phone = identifiers.phone
    ? normalizePhoneForHashing(identifiers.phone)
    : null
  if (phone) {
    const hashed = await sha256Hex(phone)
    if (hashed) userData.sha256_phone_number = hashed
  }

  if (Object.keys(userData).length === 0) return

  storeEnhancedConversionUserData(userData)

  try {
    getGtag()?.('set', 'user_data', userData)
  } catch (error) {
    console.error('[Analytics] Error setting enhanced conversion data:', error)
  }
}

// Next can commit a route with an empty <title> while its head streams in.
// Hold only that route's GA commands, in order, until the title arrives.
// Capture payloads now so quick visits never inherit the next route's URL.
type GoogleHit = { name: EventType; params: Record<string, unknown> }
let pendingTitle: {
  path: string
  hits: GoogleHit[]
  flush: () => void
} | null = null

function sendGoogleHit(gtag: NonNullable<Window['gtag']>, hit: GoogleHit) {
  const path = window.location.pathname
  if (hit.name === 'page_view') {
    pendingTitle?.flush()
    // Automatic form and scroll hits inherit the same clean defaults.
    gtag('set', {
      page_location: hit.params.page_location,
      page_referrer: hit.params.page_referrer ?? '',
    })

    if (!document.title) {
      const hits = [hit]
      const flush = () => {
        observer.disconnect()
        window.clearTimeout(timeout)
        window.removeEventListener('pagehide', flush)
        pendingTitle = null
        if (isInternalTraffic()) return
        const title = window.location.pathname === path && document.title
        const safeTitle = sanitizeAnalyticsParamValue('page_title', title || hit.params.page_title)
        for (const { name, params } of hits) {
          gtag('event', name, { ...params, page_title: safeTitle })
        }
      }
      const observer = new MutationObserver(() => {
        if (document.title) flush()
      })
      observer.observe(document.head, { childList: true, subtree: true, characterData: true })
      const timeout = window.setTimeout(flush, 600)
      window.addEventListener('pagehide', flush)
      pendingTitle = { path, hits, flush }
      return
    }
  }

  if (pendingTitle && pendingTitle.path === hit.params.page_path) {
    pendingTitle.hits.push(hit)
    return
  }
  gtag('event', hit.name, hit.params)
}

/**
 * Track a custom event in Google Analytics
 * @param eventName The name of the event
 * @param params Additional parameters to send with the event
 */
export function trackEvent(
  eventName: EventType,
  params?: Record<string, any>,
  options: TrackEventOptions = {},
) {
  if (typeof window === 'undefined') {
    return
  }

  const pageTitle = typeof document !== 'undefined' ? document.title : ''
  const pageLocation = getSafePageLocation()

  // Add attribution and page context to all events without adding unique,
  // high-cardinality values that make GA reports harder to use.
  const enhancedParams: Record<string, unknown> = {
    ...sanitizeAnalyticsParams({
      ...getAnalyticsAttributionContext(),
      page_location: pageLocation,
      page_title: pageTitle,
      page_path: window.location.pathname,
      ...params,
    }),
    // Merged after sanitization by design — see TrackEventOptions.
    ...(options.structuredParams ?? {}),
  }

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Analytics] Tracked event: ${eventName}`, {
      ...enhancedParams,
      event_time: new Date().toISOString(),
    })
  }

  if (isInternalTraffic()) {
    return
  }

  try {
    trackHotjarMilestone(eventName, params?.step_name)
  } catch {
    // A replay vendor must never interrupt the GA event or the application.
  }

  const vercelEvent = buildVercelCustomEvent(eventName, enhancedParams)
  if (vercelEvent) {
    try {
      trackVercel(vercelEvent.name, vercelEvent.properties)
    } catch (error) {
      console.error('[Analytics] Error tracking Vercel event:', error)
    }
  }

  if (!IS_ANALYTICS_ENABLED) {
    return
  }

  try {
    const gtag = getGtag()
    if (gtag) sendGoogleHit(gtag, { name: eventName, params: enhancedParams })
  } catch (error) {
    console.error('[Analytics] Error tracking event:', error)
  }
}

/**
 * Track a page view in Google Analytics
 * @param path The path of the page
 * @param title The title of the page
 */
export function trackPageView(
  path: string,
  title: string,
  options: PageViewOptions = {},
) {
  if (typeof window === 'undefined') {
    return
  }

  const normalizedPath = path || window.location.pathname || '/'
  const now = Date.now()
  const lastPageView = window.__PRISM_LAST_PAGEVIEW
  if (
    lastPageView &&
    lastPageView.path === normalizedPath &&
    now - lastPageView.timestamp < 1000
  ) {
    return
  }

  window.__PRISM_LAST_PAGEVIEW = {
    path: normalizedPath,
    timestamp: now,
  }

  const pageTitle =
    title || (typeof document !== 'undefined' ? document.title : normalizedPath)
  const pageLocation = getSafePageLocation()
  const pageReferrer =
    options.previousUrl ??
    (typeof document !== 'undefined' ? document.referrer : '')

  trackEvent('page_view', {
    page_path: normalizedPath,
    page_title: pageTitle,
    page_referrer: pageReferrer,
    page_location: pageLocation,
    previous_path: options.previousPath,
  })
}

export type CTAClickContext = {
  /** Public service id when the CTA opens a Website, Content, Ads, or AEO path. */
  service?: string
  /** Social hub platform when the CTA is on /ig, /tiktok, or /youtube. */
  platform?: string
  /** Internal destination path, when known and already sanitized by the caller. */
  destination?: string
}

/**
 * Track a CTA button click with enhanced tracking
 * @param ctaText The text of the CTA
 * @param location The location of the CTA on the page
 * @param context Optional service/platform/destination dimensions
 */
export function trackCTAClick(
  ctaText: string,
  location: string,
  context: CTAClickContext = {},
) {
  trackEvent('cta_click', {
    cta_text: ctaText,
    cta_location: location,
    ...context,
  })

  // Add breadcrumb for user journey tracking
  if (isSentryInitialized()) {
    addBreadcrumb(`CTA clicked: ${ctaText}`, 'user', 'info', {
      ctaText,
      location,
      ...context,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    })
  }
}

/**
 * Track a navigation click
 * @param linkText The text of the navigation link
 * @param destination The destination path
 */
export function trackNavigation(linkText: string, destination: string) {
  trackEvent('navigation', {
    link_text: linkText,
    destination: destination,
    navigation_type: 'user_click',
  })
}

/**
 * Track a service card click
 * @param serviceName The name of the service
 * @param destination The destination path
 */
export function trackServiceCardClick(
  serviceName: string,
  destination: string,
) {
  trackEvent('service_card_click', {
    service_name: serviceName,
    destination: destination,
  })
}

/**
 * Track a form submission
 * @param formName The name of the form
 * @param formLocation The location of the form on the site
 */
export function trackFormSubmission(
  formName: string,
  formLocation: string,
  options: FormSubmissionOptions = {},
) {
  const {
    conversionMode = 'pending',
    sendGoogleAdsConversion,
    ...leadContext
  } = options
  const conversionContext: LeadConversionContext = {
    ...leadContext,
    form_name: formName,
    form_location: formLocation,
    lead_type: leadContext.lead_type || formName,
  }

  trackEvent('form_submit_success', {
    form_name: formName,
    form_location: formLocation,
    lead_type: conversionContext.lead_type,
  })

  if (conversionMode === 'immediate') {
    trackLeadConversion(conversionContext, { sendGoogleAdsConversion })
    return
  }

  if (conversionMode === 'pending') {
    storePendingLeadConversion(conversionContext)
  }
}

/**
 * Track client showcase interaction
 * @param interactionType The type of interaction (scroll, click, etc.)
 * @param clientName The name of the client if applicable
 */
export function trackClientShowcaseInteraction(
  interactionType: string,
  clientName?: string,
) {
  trackEvent('client_showcase_interaction', {
    interaction_type: interactionType,
    client_name: clientName || 'not specified',
  })
}

/**
 * Track benefits slideshow interaction
 * @param interactionType The type of interaction (next, prev, indicator click)
 * @param slideName The name or number of the slide
 */
export function trackBenefitsInteraction(
  interactionType: string,
  slideName: string,
) {
  trackEvent('benefits_slideshow_interaction', {
    interaction_type: interactionType,
    slide_name: slideName,
  })
}

/**
 * Track video interactions
 * @param videoId The ID of the video
 * @param action The action performed (play, pause, complete, etc.)
 * @param videoTitle The title of the video if available
 */
export function trackVideoInteraction(
  videoId: string,
  action: string,
  videoTitle?: string,
) {
  trackEvent('video_interaction', {
    video_id: videoId,
    action: action,
    video_title: videoTitle || 'not specified',
  })
}

/**
 * Track external link clicks
 * @param url The URL being navigated to
 * @param linkText The text of the link if available
 */
export function trackExternalLinkClick(url: string, linkText?: string) {
  trackEvent('external_link_click', {
    ...getExternalDestinationContext(url),
    link_text: linkText || 'not specified',
  })
}

/** The install action on /app. Kept apart from generic CTA clicks so it can be a key event. */
export function trackAppStoreClick(location: string) {
  trackEvent('app_store_click', { cta_location: location })
}

/** A visitor changed the demo phone's screen themselves (never the auto-advance). */
export function trackAppDemoScreenSelect(
  screen: string,
  method: 'tab' | 'keyboard' | 'screen',
) {
  trackEvent('app_demo_screen_select', {
    demo_screen: screen,
    select_method: method,
  })
}

export function trackBookCallClick(
  linkText: string,
  location: string,
  url?: string,
) {
  trackEvent('book_call_click', {
    ...getExternalDestinationContext(url || ''),
    link_text: linkText,
    booking_location: location,
  })
}

export function trackContactActionClick(
  contactMethod: 'email' | 'phone',
  location: string,
) {
  trackEvent('contact_action_click', {
    contact_method: contactMethod,
    contact_location: location,
  })
}

export function trackLinkInteraction(
  href: string,
  label: string,
  location: string,
) {
  trackCTAClick(label, location)

  if (href.startsWith('mailto:')) {
    trackContactActionClick('email', location)
    return
  }

  if (href.startsWith('tel:')) {
    trackContactActionClick('phone', location)
    return
  }

  if (
    isBookingUrl(href) ||
    hasBookingIntent(label) ||
    hasBookingIntent(location)
  ) {
    trackBookCallClick(label, location, href)
  }

  if (isExternalHttpUrl(href)) {
    trackExternalLinkClick(href, label)
  }
}

/**
 * Track file downloads
 * @param fileName The name of the file being downloaded
 * @param fileType The type/extension of the file
 */
export function trackFileDownload(fileName: string, fileType: string) {
  trackEvent('file_download', {
    file_name: fileName,
    file_type: fileType,
  })
}

/**
 * Track scroll milestones
 * @param percentage The percentage scrolled (25, 50, 75, 100)
 * @param pageTitle The title of the page
 */
export function trackScrollMilestone(percentage: number, pageTitle: string) {
  trackEvent('scroll_milestone', {
    scroll_percentage: percentage,
    page_title: pageTitle,
  })
}

/**
 * Track errors encountered by users with enhanced Sentry integration
 * @param errorType The type of error
 * @param errorMessage The error message
 * @param errorLocation Where the error occurred
 * @param additionalContext Optional additional context for debugging
 */
export function trackError(
  errorType: string,
  errorMessage: string,
  errorLocation: string,
  additionalContext?: Record<string, any>,
) {
  // Track in Google Analytics for business metrics
  trackEvent('error', {
    error_type: errorType,
    error_message: errorMessage,
    error_location: errorLocation,
  })

  // Also capture in Sentry for detailed debugging (if available)
  if (isSentryInitialized()) {
    captureErrorWithContext(errorMessage, {
      errorType,
      component: errorLocation,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      additionalData: {
        errorLocation,
        ...additionalContext,
      },
    })
  }
}

/**
 * Track user preferences
 * @param preferenceType The type of preference (theme, language, etc.)
 * @param preferenceValue The value selected
 */
export function trackUserPreference(
  preferenceType: string,
  preferenceValue: string,
) {
  trackEvent('user_preference', {
    preference_type: preferenceType,
    preference_value: preferenceValue,
  })
}

// Add a new function to track email submissions specifically for the Skool community
/**
 * Track email submission for Skool community
 * @param email The email address submitted
 * @param source The source of the submission (top form or bottom form)
 */
export function trackSkoolEmailSubmission(_email: string, source: string) {
  trackEvent('skool_email_submission', {
    source: source,
    destination_host: 'skool.com',
  })
}
