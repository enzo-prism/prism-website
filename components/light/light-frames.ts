/**
 * The traced light (public/light/). One glass prism and one sunbeam, ray
 * traced by wavelength in Blender; every frame moves the sun a little. Each
 * camera has a daylight and a lights-off sequence of the same scene, so any
 * frame can cross-fade into its twin.
 */
export const LIGHT_VIEWS = {
  wide: { count: 48, width: 1600, height: 1000, still: 26 },
  tall: { count: 40, width: 800, height: 1334, still: 18 },
} as const

export type LightView = keyof typeof LIGHT_VIEWS
export type LightTime = 'day' | 'night'

export const lightFrameSrc = (time: LightTime, view: LightView, index: number) =>
  `/light/${time}-${view}/${String(index).padStart(2, '0')}.webp`

export const lightStillSrc = (time: LightTime, view: LightView) =>
  `/light/${time}-${view}.webp`
