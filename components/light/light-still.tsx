import {
  lightStillFallbackSrc,
  lightStillSrcSet,
  type LightTime,
} from '@/components/light/light-frames'
import { cn } from '@/lib/utils'

type LightStillProps = {
  portrait?: string
  time: LightTime
  className?: string
  /** The hero still is the first thing on the page. */
  priority?: boolean
  /** Paint with everything around it: a scene that is about to be uncovered. */
  sync?: boolean
}

/** One finished frame of the scene: portrait on phones, landscape above. */
export function LightStill({
  time,
  portrait = '(max-width: 767px)',
  className,
  priority = false,
  sync = priority,
}: LightStillProps) {
  return (
    <picture>
      <source
        media={portrait}
        type="image/avif"
        srcSet={lightStillSrcSet(time, 'tall')}
        sizes="100vw"
      />
      <source media={portrait} srcSet={lightStillFallbackSrc(time, 'tall')} />
      <source
        type="image/avif"
        srcSet={lightStillSrcSet(time, 'wide')}
        // A 16:10 picture covering a tall window is wider than the window.
        // (No max() here: Safari before 26.4 ignores it in sizes.)
        sizes="(max-aspect-ratio: 8/5) 160vh, 100vw"
      />
      {/* A plain img: art direction needs <picture>, and the files are already sized. */}
      <img
        src={lightStillFallbackSrc(time, 'wide')}
        alt=""
        width={1920}
        height={1200}
        decoding={sync ? 'sync' : 'async'}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={cn('light-still absolute inset-0 size-full', className)}
      />
    </picture>
  )
}
