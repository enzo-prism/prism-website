import { ArrowRight, Smartphone } from 'lucide-react'

import TrackedLink from '@/components/tracked-link'
import { PRISM_APP_NAME } from '@/lib/prism-app'

/** A quiet tertiary link beneath the two main routes. */
export function HomeAppCard() {
  return (
    <TrackedLink
      href="/app"
      label="prism grow app"
      location="homepage hero"
      data-testid="home-app-callout"
      className="group/app mt-3 hidden min-h-11 items-center gap-2 rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring xl:inline-flex"
    >
      <Smartphone className="size-4" aria-hidden="true" />
      Track leads with {PRISM_APP_NAME} for iPhone
      <ArrowRight
        aria-hidden="true"
        className="size-3.5 transition-transform duration-(--dur-ui) group-hover/app:translate-x-1"
      />
    </TrackedLink>
  )
}
