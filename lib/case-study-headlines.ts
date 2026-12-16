/*
 * Case study headlines: what changed for the client, in one lowercase line
 * (DESIGN.md "Case studies": the H1 states the outcome; the client name is
 * its eyebrow). Each line paraphrases the published title, description or
 * story result in lib/case-study-data.ts. None adds a claim, a number or a
 * quote, and none uses an em dash.
 */
export const CASE_STUDY_HEADLINES: Readonly<Record<string, string>> = {
  'mach-1': 'an ai agent company, told by its customers.',
  'dr-christopher-wong': 'a practice handoff patients could follow.',
  'exquisite-dentistry': 'a smile gallery with a path to a consultation.',
  'olympic-bootworks': 'a boot fitting starts before the drive to tahoe.',
  'laguna-beach-dental-arts': 'a practice relaunch, measured from day one.',
  'family-first-smile-care': 'a family practice that is easy to book.',
  'town-centre-dental': 'insurance and booking within easy reach.',
  'grace-dental-santa-rosa': 'one front door for two practices.',
  'roseville-dental-academy':
    'a clearer route from course to application.',
  'rebellious-aging': 'a daily publishing rhythm for suz.',
  'wine-country-root-canal':
    'specialty care that feels calm from the first click.',
  'sr4-partners': 'a consulting presence that matches the work.',
  'infobell-it': 'complex ai engineering, made clear to buyers.',
  'canary-foundation': 'a clear path from research to giving.',
  'belize-kids-foundation': 'a direct way to support children in belize.',
  'canary-cove': 'a private stay guests can plan room by room.',
  'we-are-saplings': 'emotional learning, told through its characters.',
  'coast-periodontics-and-laser-surgery':
    'one site for anxious patients and referring dentists.',
  'practice-transitions-institute':
    'transition advice that earns trust before the first call.',
  'leadership-retreat': 'three days in savannah, easy to plan.',
  'michael-njo-dds': 'guidance at every stage of practice ownership.',
  'saorsa-growth-partners': 'a focused consultancy with a clear front door.',
  'mataria-dental-group': 'a practice handoff told as a human story.',
  'waikiki-dental': 'a calmer way to plan a dental visit.',
  'sacramento-dental-medicine': 'a faster path to urgent dental care.',
}

export function getCaseStudyHeadline(slug: string): string | undefined {
  return CASE_STUDY_HEADLINES[slug]
}
