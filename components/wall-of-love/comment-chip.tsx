import { InitialsAvatar } from '@/components/wall-of-love/initials-avatar'
import {
  getHandleMonogram,
  type CommunityComment,
} from '@/components/wall-of-love/wall-of-love-feed'

/** One short Instagram comment, sized for a marquee rail. */
export function CommentChip({ comment }: { comment: CommunityComment }) {
  return (
    <figure className="wol-chip">
      <InitialsAvatar initials={getHandleMonogram(comment.handle)} size="sm" />
      <blockquote className="whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] text-foreground sm:text-[15px]">
        &ldquo;{comment.text}&rdquo;
      </blockquote>
      <figcaption className="flex items-center gap-1.5 whitespace-nowrap text-[13px] text-subtle">
        {comment.handle}
        <span aria-hidden="true" className="wol-ig size-3.5" />
        <span className="sr-only">on Instagram</span>
      </figcaption>
    </figure>
  )
}

export default CommentChip
