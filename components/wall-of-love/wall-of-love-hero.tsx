import HomeCountUp from '@/components/home/HomeCountUp'
import { LightSpill } from '@/components/light/light-spill'
import { Marquee } from '@/components/prism/marquee'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { CommentChip } from '@/components/wall-of-love/comment-chip'
import {
  clientNotes,
  communityComments,
  getMarqueeRows,
} from '@/components/wall-of-love/wall-of-love-feed'
import { SOCIAL_PROOF_VERIFIED_AT, SOCIAL_PROOF } from '@/lib/proof-metrics'

const socialStats = [
  SOCIAL_PROOF.instagram,
  SOCIAL_PROOF.tiktok,
  SOCIAL_PROOF.youtube,
] as const

const marqueeRows = getMarqueeRows(3, 12)
const marqueeDurations = [78, 92, 84]

export function WallOfLoveHero() {
  return (
    <section
      id="wall-of-love-hero"
      aria-labelledby="wall-of-love-title"
      className="relative isolate overflow-hidden pb-20 pt-10 sm:pb-28 sm:pt-16"
    >
      <LightSpill />

      <div className="prism-container">
        <div className="grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-end">
          <h1
            id="wall-of-love-title"
            className="text-display max-w-[8ch] pb-2 lg:text-[clamp(6rem,10.5vw,10rem)]"
          >
            wall of love.
          </h1>
          <div className="prism-rise flex flex-col items-start [--rise-delay:120ms] lg:pb-5">
            <p className="text-lead max-w-[38ch] text-pretty text-muted-foreground">
              Verbatim notes from clients and followers.{' '}
              <span className="text-foreground">
                {clientNotes.length} client notes, {communityComments.length} community comments.
              </span>
            </p>
            <WaitlistButton location="wall of love hero" size="xl" className="mt-7 max-sm:w-full" />
          </div>
        </div>

        <dl
          aria-label="Prism audience by channel"
          className="prism-rise mt-14 grid grid-cols-3 gap-5 sm:mt-20 sm:gap-10 [--rise-delay:240ms]"
        >
          {socialStats.map((channel) => (
            <div key={channel.platform} className="flex flex-col">
              <dt className="text-[15px] font-medium text-foreground">{channel.platform}</dt>
              <dd className="mt-3 text-[clamp(1.75rem,5vw,4rem)] font-semibold leading-none tracking-[-0.05em] text-foreground [font-stretch:var(--display-width)]">
                <HomeCountUp value={channel.audience} />
              </dd>
              <dd className="mt-3 text-[13px] text-muted-foreground sm:text-[15px]">
                {channel.audienceLabel}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[13px] text-subtle">
          Audience as of {SOCIAL_PROOF_VERIFIED_AT}. Channel totals, not deduplicated
          people.
        </p>
      </div>

      <div
        role="region"
        aria-label="Short comments on Prism's Instagram posts"
        className="mt-16 flex flex-col gap-3 sm:mt-20"
      >
        {marqueeRows.map((row, index) => (
          <Marquee
            key={index}
            duration={marqueeDurations[index] ?? 80}
            reverse={index % 2 === 1}
            gap="0.75rem"
          >
            {row.map((comment) => (
              <CommentChip key={comment.key} comment={comment} />
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  )
}

export default WallOfLoveHero
