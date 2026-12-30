import {
  glassStillSrc,
  glassStillSrcSet,
  GLASS,
} from '@/components/light/glass-frames'
import { GlassTurn } from '@/components/light/glass-turn'
import type { LightTime } from '@/components/light/light-frames'
import type { PrismServiceId } from '@/lib/services'
import { cn } from '@/lib/utils'

type GlassArtProps = {
  id: PrismServiceId
  /** `room` stays in the dark whatever the page does. */
  light?: 'page' | 'room'
  /** Turns with the pointer, keyboard focus, or the scroll on touch screens. */
  turns?: boolean
  /** On the first screen: loads with the page instead of waiting for a scroll. */
  first?: boolean
  sizes?: string
  /** Where the picture is held when the box crops it. */
  position?: string
  className?: string
}

/**
 * One service as a glass object in its own light. The picture fills its
 * positioned parent. Decorative: the service is always named beside it.
 */
export function GlassArt({
  id,
  light = 'page',
  turns = false,
  first = false,
  sizes = '(min-width: 768px) 640px, 92vw',
  position = '60% 50%',
  className,
}: GlassArtProps) {
  const still = (time: LightTime, visibility?: string) => (
    // A plain img: the files are already sized, and only the shown one loads.
    <img
      src={glassStillSrc(id, time)}
      srcSet={glassStillSrcSet(id, time)}
      sizes={sizes}
      alt=""
      width={GLASS.width}
      height={GLASS.height}
      loading={first ? 'eager' : 'lazy'}
      decoding="async"
      style={{ objectPosition: position }}
      className={cn('absolute inset-0 size-full object-cover', visibility)}
    />
  )
  return (
    <div
      aria-hidden="true"
      className={cn(
        'absolute inset-0 -z-10 overflow-hidden rounded-[inherit]',
        // The room's own colour comes through the black of the picture.
        light === 'room' && 'mix-blend-screen',
        className,
      )}
    >
      <div className="absolute inset-0">
        {light === 'room' ? (
          still('night')
        ) : (
          <>
            {still('day', 'dark:hidden')}
            {still('night', 'hidden dark:block')}
          </>
        )}
        {turns ? <GlassTurn id={id} light={light} position={position} /> : null}
      </div>
    </div>
  )
}
