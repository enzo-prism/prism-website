/** Each tile stands on a ground taken from the client's own site. */
export const LOOKS: Record<
  string,
  { ground: string; glow: string; film?: string; phoneFilm?: string }
> = {
  'exquisite-dentistry': { ground: '#2a2318', glow: '#b8935a' },
  'olympic-bootworks': {
    ground: '#0f2747',
    glow: '#3f7fd0',
    film: '/case-studies/olympic-bootworks-desktop.mp4',
    phoneFilm: '/case-studies/olympic-bootworks-mobile.mp4',
  },
  'practice-transitions-institute': {
    ground: '#07323d',
    glow: '#2f8f9c',
    film: '/case-studies/practice-transitions-institute-desktop.mp4',
    phoneFilm: '/case-studies/practice-transitions-institute-mobile.mp4',
  },
  'mach-1': {
    ground: '#1c1338',
    glow: '#7a5cf0',
    film: '/case-studies/mach-1/site-film-desktop.mp4',
    phoneFilm: '/case-studies/mach-1/site-film-mobile.mp4',
  },
}
