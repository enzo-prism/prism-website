import { lightStillSrc, type LightTime } from '@/components/light/light-frames'
import { cn } from '@/lib/utils'

type LightStillProps = {
  time: LightTime
  className?: string
  /** The hero still is the first thing on the page. */
  priority?: boolean
}

/** One finished frame of the scene: portrait on phones, landscape above. */
export function LightStill({ time, className, priority = false }: LightStillProps) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={lightStillSrc(time, 'tall')} />
      {/* eslint-disable-next-line @next/next/no-img-element -- art direction needs <picture>, and the files are already sized WebP */}
      <img
        src={lightStillSrc(time, 'wide')}
        alt=""
        width={1920}
        height={1200}
        decoding={priority ? 'sync' : 'async'}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={cn('light-still absolute inset-0 size-full', className)}
      />
    </picture>
  )
}
