import type { Metadata } from "next"
import AboutClientPage from "./client-page"
import { buildRouteMetadata } from "@/lib/seo/metadata"

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'About Design Prism and Enzo Sison',
  description: 'Meet Enzo Sison, founder of Prism (Design Prism). Why we help great small businesses get attention and turn it into growth, and how we work.',
  path: "/about",
})

export default function AboutPage() {
  return (
    <>
      <AboutClientPage />
    </>
  )
}
