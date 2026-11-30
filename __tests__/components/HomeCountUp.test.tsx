import { render, screen } from '@testing-library/react'

import { htmlPageToMarkdown } from '@/lib/html-to-markdown'
import HomeCountUp from '@/components/home/HomeCountUp'

describe('HomeCountUp', () => {
  it('exports the final value once alongside its label in Markdown', () => {
    const { container } = render(
      <main><a href="/case-studies"><HomeCountUp value="8,952" /><span>New users</span></a></main>,
    )
    const markdown = htmlPageToMarkdown({
      html: container.innerHTML,
      url: 'https://www.design-prism.com/',
    })
    expect(markdown).toContain('[8,952 New users]')
    expect(markdown.match(/8,952/g)).toHaveLength(1)
  })

  it('keeps the final value available to assistive technology', () => {
    render(<HomeCountUp value="$100K" />)

    expect(
      screen.getByText('$100K', { selector: '.sr-only' }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByText('$100K', { selector: '[aria-hidden="true"]' }),
    ).toHaveLength(2)
  })
})
