import { HOMEPAGE_HERO } from '@/components/home/homepage-content'
import { ClientLogoRail } from '@/components/prism/client-logo-rail'

/** The client logo rail that closes the homepage hero. */
export default function HomeLogoRail() {
  return (
    <ClientLogoRail
      id="clients"
      label={HOMEPAGE_HERO.logosLabel}
      className="relative py-6 sm:py-8"
    />
  )
}
