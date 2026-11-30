import { ClientLogo } from '@/components/prism/client-logo'
import { Marquee } from '@/components/prism/marquee'
import { CLIENT_LOGOS } from '@/lib/client-logos'
import { cn } from '@/lib/utils'

type ClientLogoRailProps = {
  /** Mono caption above the rail. */
  label: string
  id?: string
  className?: string
  /** Seconds per loop. */
  duration?: number
}

/**
 * Every current client's real logo, tinted to one quiet tone and drifting
 * left; hovering a mark brightens it. Reduced motion and the locked
 * screenshots see a static row (the Marquee base frame).
 */
export function ClientLogoRail({
  label,
  id,
  className,
  duration = 70,
}: ClientLogoRailProps) {
  return (
    <div id={id} data-testid="client-logo-rail" className={cn('prism-logo-rail relative', className)}>
      <p className="prism-container text-center font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">
        {label}
      </p>
      <Marquee
        label="Prism clients"
        duration={duration}
        gap="3.5rem"
        className="mt-7 sm:mt-8"
      >
        {CLIENT_LOGOS.map((logo) => (
          <ClientLogo key={logo.slug} logo={logo} />
        ))}
      </Marquee>
    </div>
  )
}

export default ClientLogoRail
