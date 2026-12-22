import type { CSSProperties } from 'react'

import { DEFAULT_BLOG_FEATURED_IMAGE } from '@/lib/blog-images'
import {
  PRISM_SERVICE_BANDS,
  PRISM_SERVICE_GROUNDS,
  type PrismServiceId,
} from '@/lib/services'

export type BlogTopic = 'engineering' | 'design' | 'marketing'

export const BLOG_TOPIC_LABELS: Record<BlogTopic, string> = {
  engineering: 'Engineering',
  design: 'Design',
  marketing: 'Marketing',
}

/** Short, stable date label used on cards and post headers. */
export function formatBlogDate(value: string, month: 'short' | 'long' = 'short') {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month,
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function toIsoDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

const GENERIC_COVER_PATTERNS = [DEFAULT_BLOG_FEATURED_IMAGE, 'Prism_rgeypo', '/prism-opengraph.png']

/** True when a post has its own cover art (not the shared Prism placeholder). */
export function hasCustomCover(image?: string | null): image is string {
  if (!image || typeof image !== 'string') return false
  const trimmed = image.trim()
  if (!trimmed) return false
  return !GENERIC_COVER_PATTERNS.some((pattern) => trimmed.includes(pattern))
}

/** Rough reading time from MDX source (strips code, tags, and markdown syntax). */
export function estimateReadingMinutes(source: string) {
  const text = source
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~\-[\]()!|]/g, ' ')
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 230))
}


function hashString(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/**
 * Deterministic two-color spectrum light for a generated cover, so posts
 * without custom art still read as distinct without inventing imagery.
 */
const COVER_ROOMS: Record<BlogTopic, readonly PrismServiceId[]> = {
  engineering: ['website', 'aeo'],
  design: ['website', 'content'],
  marketing: ['ads', 'content', 'aeo'],
}

/**
 * Posts without art get one of the four service rooms, picked by topic, with
 * the ray falling at an angle seeded by the slug. Same slug, same cover.
 */
export function getCoverRoom(seed: string, topic: BlogTopic): CSSProperties {
  const hash = hashString(seed)
  const rooms = COVER_ROOMS[topic]
  const room = rooms[hash % rooms.length]
  return {
    '--ground': PRISM_SERVICE_GROUNDS[room],
    '--band': PRISM_SERVICE_BANDS[room],
    '--ray-angle': `${22 + ((hash >> 6) % 30)}deg`,
    '--ray-x': `${34 + ((hash >> 12) % 34)}%`,
  } as CSSProperties
}
