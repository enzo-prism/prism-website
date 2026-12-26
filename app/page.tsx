import type { Metadata } from "next"
import { buildRouteMetadata } from "@/lib/seo/metadata"
export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Small business website design, content, ads & AEO',
  description:
    'Design Prism (design-prism.com) helps great small businesses get attention and turn it into growth with website design, content, ads, and AEO.',
  path: "/",
})

import ClientPage from "./client-page"

export default function Home() {
  return <ClientPage />
}
