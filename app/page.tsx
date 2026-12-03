import type { Metadata } from "next"
import { buildRouteMetadata } from "@/lib/seo/metadata"
export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Small business website design, content, ads & AEO',
  description:
    'Design Prism (design-prism.com) is a small business growth team of designers, engineers, and marketers for websites, content, ads, and AEO.',
  path: "/",
})

import ClientPage from "./client-page"

export default function Home() {
  return <ClientPage />
}
