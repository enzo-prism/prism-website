import { fireEvent, render, screen, within } from '@testing-library/react'
import FaqExplorer from '@/app/faq/faq-explorer'

const topics = [
  { id: 'pricing', title: 'Pricing', items: [{ question: 'What does it cost?', answer: 'We quote each project.' }] },
  { id: 'timing', title: 'Timing', items: [{ question: 'When can I start?', answer: 'Apply this month.' }] },
]

describe('FAQ search navigation', () => {
  it('only links to matching sections and restores the links when cleared', () => {
    render(<FaqExplorer topics={topics} />)
    const search = screen.getByRole('searchbox')
    const navigation = within(screen.getByRole('navigation', { name: 'FAQ topics' }))
    fireEvent.change(search, { target: { value: 'cost' } })
    expect(navigation.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '#faq-pricing')
    expect(navigation.queryByRole('link', { name: 'Timing' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(search).toHaveFocus()
    expect(navigation.getByRole('link', { name: 'Timing' })).toHaveAttribute('href', '#faq-timing')
  })

  it('returns focus to the input when clearing from the empty state', () => {
    render(<FaqExplorer topics={topics} />)
    const search = screen.getByRole('searchbox')
    fireEvent.change(search, { target: { value: 'no matches' } })
    const clearButtons = screen.getAllByRole('button', { name: 'Clear search' })
    expect(clearButtons).toHaveLength(2)
    fireEvent.click(clearButtons[1])
    expect(search).toHaveValue('')
    expect(search).toHaveFocus()
  })
})
