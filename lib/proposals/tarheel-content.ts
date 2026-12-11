import "server-only"

/**
 * Final copy for the private Tar Heel Periodontics proposal. Source:
 * /workspace/tarheel-proposal/content.md (Dec 11, 2026). Used as written:
 * no em dashes, no invented stats or testimonials. Server-only, so none of
 * it can reach a client bundle. Only the unlocked page imports this file.
 */

export type DeliverableIcon =
  | "locations"
  | "doctors"
  | "insurance"
  | "services"
  | "education"
  | "scheduling"
  | "search"
  | "mobile"

export const TARHEEL_CONTENT = {
  hero: {
    eyebrow: "Prepared for Tar Heel Periodontics and Implant Dentistry",
    headline: "A website as elevated as the care you give.",
    subhead:
      "A modern, refreshed home for all seven offices, every doctor, and every patient, built to help more families across the Triangle find you, on Google and in AI search.",
    meta: "Prepared for Melissa Papp · December 2026",
  },
  heard: {
    label: "What we heard",
    items: [
      "25 years of trusted care, and a website that hasn't caught up yet.",
      "Leadership wants it to feel elevated, with the same brand and colors you already love.",
      "Patients should easily see each office, which doctors practice there, and when it's open.",
      "Your new in-network insurances deserve a clear, beautiful spot.",
      "Less text, more visuals.",
      "Your continuing education courses and registration need a great home too.",
      "2027 is a year of change: stronger presence in the community, better visibility in search and AI, and fuller schedules at every office.",
    ],
  },
  build: {
    label: "What we'll build",
    items: [
      {
        icon: "locations",
        text: "Location pages for all seven offices: Raleigh, Wake Forest, Cary, Durham, Garner, Pittsboro, and Fuquay-Varina, each with its doctors, hours, open days, map, and directions. A simple location picker on the homepage.",
      },
      {
        icon: "doctors",
        text: "Doctor profiles: a polished bio for each periodontist, showing which offices they see patients at, so patients can always find a provider that fits. Staff bios optional.",
      },
      {
        icon: "insurance",
        text: "In-network insurance showcase: a clean, scrolling display of the plans you accept.",
      },
      {
        icon: "services",
        text: "Services, made visual: implants, All-on-X, gum disease care, grafting, laser therapy, and sedation, explained clearly with modern graphics instead of walls of text.",
      },
      {
        icon: "education",
        text: "Continuing education hub: course pages and registration for your referring doctors and their teams.",
      },
      {
        icon: "scheduling",
        text: "Easy scheduling: clear calls to action on every page, connected to your current booking system.",
      },
      {
        icon: "search",
        text: "Search and AI search foundation (SEO and AEO): each office set up to show up for local searches, plus structure that helps tools like ChatGPT and Google's AI recognize Tar Heel as a community leader.",
      },
      {
        icon: "mobile",
        text: "Fast, mobile-first, and accessible on every device.",
      },
    ] satisfies { icon: DeliverableIcon; text: string }[],
  },
  own: {
    label: "You own everything",
    headline: "You own it. All of it.",
    body: "Everything we create for Tar Heel, the design, the content, and the code, belongs to you. No renting your website. We see this as a partnership, and we work closely with you and your team the whole way.",
  },
  timeline: {
    label: "Timeline",
    headline: "Fully live within 30 days.",
    steps: [
      {
        week: "Week 1",
        name: "Kickoff",
        text: "We gather photos, doctor details, hours, insurances, and logins, and confirm your priorities.",
      },
      {
        week: "Week 2",
        name: "Design",
        text: "You see the new homepage and a location page and share feedback.",
      },
      {
        week: "Week 3",
        name: "Build",
        text: "All pages, doctor profiles, insurance showcase, and CE hub come together.",
      },
      {
        week: "Week 4",
        name: "Launch",
        text: "Final review with you, then we go live and connect everything.",
      },
    ],
    note: "The 30 days start once we have your photos, details, and access.",
  },
  investment: {
    label: "Investment",
    plan: "Prism Growth Plan",
    price: "$1,000 per month",
    line: "No setup fee. Month to month.",
    includes: [
      "Your brand-new website, every page, fully live within 30 days",
      "Hosting, security, and updates",
      "Ongoing search and AI search work for every office",
      "Changes and new content as your practice grows",
      "A partner who knows your practice",
    ],
    footnote:
      "After launch, the same plan keeps everything running and growing. Ads and extra growth work can be added whenever it makes sense.",
  },
  why: {
    label: "Why Prism",
    items: [
      {
        lead: "Design first",
        text: "a site that looks as trusted as your practice already is.",
      },
      {
        text: "Built for how patients search today, including AI tools.",
      },
      {
        text: "We work with practices their communities love, and we treat every project as a partnership.",
      },
    ] as { lead?: string; text: string }[],
  },
  next: {
    label: "Next steps",
    steps: [
      "Review this with your leadership on December 21.",
      "Let's talk on December 29 to answer questions.",
      "Once you're ready, we kick off and have you live within 30 days.",
    ],
    cta: "Email Enzo",
    email: "enzo@design-prism.com",
    signoff:
      "Thank you, Melissa. We'd love to help Tar Heel's next 25 years look as good as the first.",
  },
}
