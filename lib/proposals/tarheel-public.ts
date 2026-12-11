/**
 * Public facts about Tar Heel Periodontics, copied from tarheelperio.com
 * (contact and doctors pages, read Dec 11, 2026). Nothing here is proposal
 * copy, so client components may import it: the concept previews on the
 * unlocked page use it to show the practice its own offices and doctors.
 * The proposal itself stays in the server-only tarheel-content.ts.
 */

export type TarheelOffice = {
  city: string
  street: string
  suite?: string
  cityLine: string
}

export const TARHEEL_OFFICES: TarheelOffice[] = [
  { city: "Raleigh", street: "10931 Strickland Rd.", suite: "Suite 101", cityLine: "Raleigh, NC 27615" },
  { city: "Wake Forest", street: "600 Dr. Calvin Jones Hwy.", suite: "Suite 112", cityLine: "Wake Forest, NC 27587" },
  { city: "Cary", street: "3100 NC Hwy 55", suite: "Suite 203", cityLine: "Cary, NC 27519" },
  { city: "Durham", street: "245 E. NC Hwy 54", suite: "Suite 203", cityLine: "Durham, NC 27713" },
  { city: "Garner", street: "1235 US Highway 70", cityLine: "Garner, NC 27529" },
  { city: "Pittsboro", street: "32 Industrial Park Dr.", cityLine: "Pittsboro, NC 27312" },
  { city: "Fuquay-Varina", street: "1886 Broad St.", cityLine: "Fuquay-Varina, NC 27526" },
]

export const TARHEEL_PHONE = "(919) 844-7140"

/** Doctors as listed on tarheelperio.com/tar-heel-perio-doctors (Sept 2026). */
export const TARHEEL_DOCTORS = [
  { name: "Michael Kretchmer", credentials: "DDS, MS" },
  { name: "Michael Stella", credentials: "DDS, MS" },
  { name: "Justin Valentine", credentials: "DDS, MS" },
  { name: "Diksha Katwal", credentials: "DDS, MSD, MBA" },
  { name: "Megumi Williamson", credentials: "DDS, MS, PhD" },
  { name: "Laurence Eggart", credentials: "DMD, MSD" },
  { name: "Nina Karnuta", credentials: "DMD, MS" },
  { name: "Jaden Lee", credentials: "DMD, MS, PhD" },
] as const

/** Tar Heel's existing brand (tarheelperio.com): navy and steel blue. */
export const TARHEEL_BRAND = {
  navy: "#0E3664",
  ink: "#164063",
  steel: "#5998AC",
} as const
