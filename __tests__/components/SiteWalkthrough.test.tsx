import { fireEvent, render, screen, within } from '@testing-library/react'
import fs from 'node:fs'
import path from 'node:path'

import Olympic from '@/app/case-studies/olympic-bootworks/page'
import Cove from '@/app/case-studies/canary-cove/page'
import Foundation from '@/app/case-studies/canary-foundation/page'
import Pti from '@/app/case-studies/practice-transitions-institute/page'

jest.mock('@/components/case-study-minimal', () => ({
  __esModule: true,
  default: ({ afterStory }: { afterStory: React.ReactNode }) => afterStory,
}))

jest.mock('@/hooks/use-mobile', () => ({ useMobile: () => false }))

describe('case study site walkthroughs', () => {
  it.each([
    ['olympic-bootworks', Olympic, 4],
    ['canary-cove', Cove, 3],
    ['canary-foundation', Foundation, 3],
    ['practice-transitions-institute', Pti, 4],
  ] as const)(
    'provides matching films, posters and caption cues for %s',
    (slug, Page, count) => {
      render(<Page />)
      const section = document.getElementById('walkthrough')!
      const buttons = within(section).getAllByRole('button', { name: /^Play / })
      expect(buttons).toHaveLength(count)
      const prefix = '/case-studies/' + slug
      const cues = fs.readFileSync(
        path.join(process.cwd(), 'public', prefix + '.vtt'),
        'utf8',
      )
      expect(cues.match(/ --> /g)).toHaveLength(count)
      for (const view of ['Desktop', 'Mobile']) {
        const toggle = screen.getByRole('button', { name: view })
        fireEvent.click(toggle)
        expect(toggle).toHaveAttribute('aria-pressed', 'true')
        const video = section.querySelector('video')!
        expect(video.controls).toBe(true)
        expect(video.preload).toBe('none')
        expect(video.autoplay).toBe(false)
        expect(video).toHaveAttribute(
          'src',
          prefix + '-' + view.toLowerCase() + '.mp4',
        )
        expect(video).toHaveAttribute(
          'poster',
          expect.stringContaining(
            encodeURIComponent(prefix + '-home-' + view.toLowerCase() + '.jpg'),
          ),
        )
        expect(video.querySelector('track')).toHaveAttribute(
          'src',
          prefix + '.vtt',
        )
        const poster = new URL(video.poster).searchParams.get('url')
        for (const file of [video.getAttribute('src')!, poster!]) {
          expect(
            fs.existsSync(path.join(process.cwd(), 'public', file)),
          ).toBe(true)
        }
        video.play = jest.fn().mockResolvedValue(undefined)
        video.scrollIntoView = jest.fn()
        fireEvent.click(buttons[count - 1])
        expect(video.currentTime).toBe((count - 1) * 5)
        expect(video.play).toHaveBeenCalledTimes(1)
      }
    },
  )
})
