/**
 * The traced light (public/light/). One glass prism and one sunbeam, ray
 * traced by wavelength in Blender; every frame moves the sun a little. Each
 * camera has a daylight and a lights-off sequence of the same scene, so any
 * frame can cross-fade into its twin.
 *
 * Every picture is encoded once, straight from the lossless render, at the
 * sizes below. Never enlarge or re-encode a published file: render again and
 * run scripts/encode-light-frames.mjs.
 */
export const LIGHT_VIEWS = {
  wide: { count: 48, still: 26, frameWidths: [1920, 2880], stillWidths: [1920, 2880, 3840] },
  tall: { count: 40, still: 18, frameWidths: [1284], stillWidths: [1284, 2000] },
} as const

/** Compact landscape phones have space for the wide camera beside the copy. */
export const HERO_PORTRAIT =
  '(max-width: 559px), (max-width: 767px) and (min-height: 501px)'

export type LightView = keyof typeof LIGHT_VIEWS
export type LightTime = 'day' | 'night'

/** The smallest published frame that covers `pixels` device pixels. */
export function lightFrameWidth(view: LightView, pixels: number): number {
  const widths: readonly number[] = LIGHT_VIEWS[view].frameWidths
  // A frame may be stretched by up to 5% before the next size is worth it.
  return widths.find((width) => width * 1.05 >= pixels) ?? widths[widths.length - 1]
}

export const lightFrameSrc = (
  time: LightTime,
  view: LightView,
  width: number,
  index: number,
) => `/light/${time}-${view}-${width}/${String(index).padStart(2, '0')}.avif`

export const lightStillSrc = (time: LightTime, view: LightView, width: number) =>
  `/light/${time}-${view}-${width}.avif`

export const lightStillSrcSet = (time: LightTime, view: LightView) =>
  LIGHT_VIEWS[view].stillWidths
    .map((width) => `${lightStillSrc(time, view, width)} ${width}w`)
    .join(', ')

/** For browsers without AVIF. */
export const lightStillFallbackSrc = (time: LightTime, view: LightView) =>
  `/light/${time}-${view}-${LIGHT_VIEWS[view].stillWidths[0]}.webp`
