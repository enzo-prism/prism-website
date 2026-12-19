import type { Metadata } from "next"
import CaseStudiesPage from "./client-page"
import { buildRouteMetadata } from "@/lib/seo/metadata"

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Small business website and SEO case studies',
  description: 'Explore dental, retail and hospitality websites built by Prism. Compare booking flows, mobile walkthroughs and dated Google Search results.',
  path: "/case-studies",
  ogImage: "/prism-opengraph.png",
})

export default function CaseStudies() {
  return <CaseStudiesPage />
}
