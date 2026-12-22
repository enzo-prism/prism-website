import Image from 'next/image'
import { Cpu, Megaphone, PenTool } from 'lucide-react'

import styles from './blog-cover.module.css'
import { getCoverRoom, hasCustomCover, type BlogTopic } from '@/components/blog/blog-utils'
import { cn } from '@/lib/utils'

const TOPIC_ICONS = {
  engineering: Cpu,
  design: PenTool,
  marketing: Megaphone,
} as const

type BlogCoverProps = {
  slug: string
  title: string
  image?: string
  topic: BlogTopic
  topicLabel: string
  className?: string
  sizes?: string
  priority?: boolean
  /** Larger glyph and label for the featured post. */
  size?: 'default' | 'large'
}

/**
 * Post cover. Real cover art renders through next/image; posts that only
 * carry the shared Prism placeholder get a generated one instead: a service
 * room, one ray, and the topic.
 */
export function BlogCover({
  slug,
  title,
  image,
  topic,
  topicLabel,
  className,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  priority = false,
  size = 'default',
}: BlogCoverProps) {
  const large = size === 'large'

  if (hasCustomCover(image)) {
    return (
      <div className={cn('relative overflow-hidden bg-popover', className)}>
        <Image
          src={image}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={/\.svg(?:$|[?#])/i.test(image)}
          className="object-cover transition-transform duration-500 ease-out group-hover/post:scale-[1.025] motion-reduce:transition-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-white)_6%,transparent)]"
        />
        <span className="sr-only">{title}</span>
      </div>
    )
  }

  const Icon = TOPIC_ICONS[topic]

  return (
    <div
      aria-hidden="true"
      className={cn('dark relative isolate overflow-hidden text-foreground', styles.room, className)}
      style={getCoverRoom(slug, topic)}
    >
      <span className={styles.ray} />
      <div
        className={cn(
          'absolute flex items-center gap-2.5 font-medium',
          large ? 'bottom-7 left-7 text-lg' : 'bottom-5 left-5 text-[15px]',
        )}
      >
        <Icon className={large ? 'size-7' : 'size-5'} strokeWidth={1.5} />
        {topicLabel}
      </div>
    </div>
  )
}

export default BlogCover
