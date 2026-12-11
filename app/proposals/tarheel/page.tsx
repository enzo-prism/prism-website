import type { Metadata } from "next"
import { cookies } from "next/headers"

import { TarheelGateForm } from "@/components/proposals/tarheel-gate-form"
import { TarheelProposal } from "@/components/proposals/tarheel-proposal"
import {
  TARHEEL_COOKIE_NAME,
  TARHEEL_PROPOSAL_PATH,
  isValidSession,
} from "@/lib/proposals/tarheel-gate"
import { buildRouteMetadata } from "@/lib/seo/metadata"

// Private proposal: never indexed, never cached, never prerendered.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  ...buildRouteMetadata({
    titleStem: "Private proposal",
    description: "A private proposal from Prism.",
    path: TARHEEL_PROPOSAL_PATH,
    index: false,
  }),
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    googleBot: { index: false, follow: false, noarchive: true },
  },
}

export default async function TarheelProposalPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>
}) {
  const jar = await cookies()
  if (isValidSession(jar.get(TARHEEL_COOKIE_NAME)?.value)) {
    return <TarheelProposal />
  }

  const { error } = await searchParams
  const code = Array.isArray(error) ? error[0] : error
  return (
    <TarheelGateForm
      error={code === "wrong" || code === "locked" ? code : undefined}
    />
  )
}
