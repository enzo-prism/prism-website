import Footer from "@/components/footer"
import Navbar from "@/components/navbar"
import {
  BreadcrumbSchema,
  CollectionPageSchema,
  ItemListSchema,
} from "@/components/schema-markup"
import { clientNotes } from "@/components/wall-of-love/wall-of-love-feed"
import type { Metadata } from "next"
import WallOfLoveClientPage from "./client-page"
import { buildRouteMetadata } from "@/lib/seo/metadata"

const PAGE_URL = "https://www.design-prism.com/wall-of-love"

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Wall of Love: Prism client reviews & notes',
  description: 'Verified notes from Prism website clients, plus comments from the small business community following Prism on Instagram.',
  path: "/wall-of-love",
  ogImage: "/prism-opengraph.png",
})

export default function WallOfLovePage() {
  return (
    <>
      <Navbar />
      <WallOfLoveClientPage />
      <Footer />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://www.design-prism.com" },
          { name: "Wall of Love", url: PAGE_URL },
        ]}
      />
      <CollectionPageSchema
        name="Wall of Love: Prism client notes"
        description="Verified notes from Prism clients and community comments."
        url={PAGE_URL}
      />
      <ItemListSchema
        name="Prism client notes"
        url={PAGE_URL}
        itemType="CreativeWork"
        items={clientNotes.map((note) => ({
          name: note.business ? `${note.name}, ${note.business.name}` : note.name,
          description: note.text,
          url: note.business
            ? `https://www.design-prism.com${note.business.href}`
            : PAGE_URL,
        }))}
      />
    </>
  )
}
