import type { LightTime } from '@/components/light/light-frames'
import type { PrismServiceId } from '@/lib/services'

/**
 * The four service objects in glass (public/glass/). Each is modelled, then
 * the sun is traced through it by wavelength, so the picture it throws on the
 * floor is its own light: scripts/glass-scene/. The turn runs 32 degrees in
 * 2 degree steps, and the still is the middle frame at retina size.
 */
export const GLASS = {
  count: 17,
  still: 8,
  width: 960,
  height: 827,
  stillWidths: [800, 1200, 1600],
} as const

export const glassFrameSrc = (
  id: PrismServiceId,
  time: LightTime,
  index: number,
) => `/glass/${id}-${time}/${String(index).padStart(2, '0')}.avif`

export const glassStillSrc = (
  id: PrismServiceId,
  time: LightTime,
  width: number = GLASS.stillWidths[0],
) => `/glass/${id}-${time}-${width}.avif`

export const glassStillSrcSet = (id: PrismServiceId, time: LightTime) =>
  GLASS.stillWidths
    .map((width) => `${glassStillSrc(id, time, width)} ${width}w`)
    .join(', ')
