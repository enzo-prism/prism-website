import { BrowserFrame } from '@/components/prism/browser-frame'
import { PhoneFrame } from '@/components/services/PhoneFrame'
import { getClientSites } from '@/components/services/client-sites'

// Front, back-left, back-right, then the phone. All current clients.
const [FRONT, LEFT, RIGHT, PHONE] = getClientSites([
  'exquisite-dentistry',
  'waikiki-dental',
  'olympic-bootworks',
  'dr-christopher-wong',
])

/**
 * /website-design hero: a fan of live client sites in browser chrome, with
 * the mobile build of a fourth site in a phone shell at the front.
 */
export function WebsiteDesignHeroVisual() {
  return (
    <div className="group/fan relative mx-auto h-[270px] sm:h-[440px] lg:h-[620px]">
      {/* The desktop frames fade into the page through a mask (not an
          overlay), so the hero grid and glow show through cleanly. */}
      <div className="mask-fade-b absolute -inset-x-12 inset-y-0 sm:-inset-x-20">
        <div className="relative mx-12 h-full sm:mx-20">
          {LEFT ? (
            <BrowserFrame
              src={LEFT.desktop}
              alt={`${LEFT.client} website built by Prism`}
              url={LEFT.host}
              sizes="(min-width: 1024px) 620px, 56vw"
              className="absolute left-0 top-[14%] w-[60%] sm:w-[54%] origin-bottom-right -rotate-[7deg] opacity-90 transition-[rotate,translate,opacity] duration-700 ease-out group-hover/fan:-translate-x-2 group-hover/fan:opacity-100"
            />
          ) : null}
          {RIGHT ? (
            <BrowserFrame
              src={RIGHT.desktop}
              alt={`${RIGHT.client} website built by Prism`}
              url={RIGHT.host}
              sizes="(min-width: 1024px) 620px, 56vw"
              className="absolute right-0 top-[14%] w-[60%] sm:w-[54%] origin-bottom-left rotate-[7deg] opacity-90 transition-[rotate,translate,opacity] duration-700 ease-out group-hover/fan:translate-x-2 group-hover/fan:opacity-100"
            />
          ) : null}
          {FRONT ? (
            <BrowserFrame
              src={FRONT.desktop}
              alt={`${FRONT.client} website built by Prism`}
              url={FRONT.host}
              priority
              sizes="(min-width: 1024px) 800px, 72vw"
              className="absolute left-1/2 top-0 z-10 w-[84%] -translate-x-1/2 sm:w-[70%] shadow-[0_50px_120px_-40px_var(--shade),0_0_0_1px_color-mix(in_srgb,var(--color-white)_6%,transparent)]"
            />
          ) : null}
        </div>
      </div>
      {PHONE ? (
        <PhoneFrame
          src={PHONE.mobile}
          alt={`${PHONE.client} mobile website built by Prism`}
          sizes="(min-width: 1024px) 200px, 22vw"
          className="absolute bottom-[-6%] right-[2%] z-40 w-[26%] max-w-[210px] rotate-[3deg] sm:right-[9%] sm:w-[17%]"
        />
      ) : null}
    </div>
  )
}

export default WebsiteDesignHeroVisual
