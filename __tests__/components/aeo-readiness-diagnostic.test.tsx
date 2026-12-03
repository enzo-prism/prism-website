import { fireEvent, render, screen } from '@testing-library/react'

import { AeoReadinessDiagnostic } from '@/components/services/AeoReadinessDiagnostic'

describe('AeoReadinessDiagnostic', () => {
  it('scores readiness interactively, updates the top priority fix, and resets cleanly', () => {
    render(<AeoReadinessDiagnostic />)

    expect(screen.getByTestId('aeo-diagnostic-score')).toHaveTextContent('0')

    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes.length).toBe(8)

    fireEvent.click(checkboxes[0])
    expect(screen.getByTestId('aeo-diagnostic-score')).toHaveTextContent('1')
    expect(checkboxes[0]).toHaveAttribute('aria-checked', 'true')

    for (let i = 1; i < checkboxes.length; i += 1) {
      fireEvent.click(checkboxes[i])
    }
    expect(screen.getByTestId('aeo-diagnostic-score')).toHaveTextContent('8')
    expect(screen.getByText(/Strong technical and proof foundation/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }))
    expect(screen.getByTestId('aeo-diagnostic-score')).toHaveTextContent('0')
  })
})
