import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import WaitlistForm from '@/components/forms/WaitlistForm'
import { PRISM_SERVICES } from '@/lib/services'
import {
  getWaitlistIntakeMonth,
  WAITLIST_DRAFT_STORAGE_KEY,
  WAITLIST_RECEIPT_STORAGE_KEY,
} from '@/lib/waitlist'

const pushMock = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
  usePathname: () => '/waitlist',
}))

const trackEvent = jest.fn()
const trackFormSubmission = jest.fn()
jest.mock('@/utils/analytics', () => ({
  trackEvent: (...args: Array<unknown>) => trackEvent(...args),
  trackFormSubmission: (...args: Array<unknown>) =>
    trackFormSubmission(...args),
}))

function createMockResponse(ok = true): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    json: jest.fn().mockResolvedValue({}),
    text: jest.fn().mockResolvedValue(''),
  } as unknown as Response
}

const continueButton = () => screen.getByRole('button', { name: /continue/i })
const submitButton = () =>
  screen.getByRole('button', { name: /join the waitlist/i })

function stepHeading() {
  return screen.getByRole('heading', { level: 2 }).textContent
}

// The aria-live announcement says "Step x of 3".
function expectStep(step: number) {
  expect(
    screen.getAllByText(new RegExp(`step ${step} of 3`, 'i')).length,
  ).toBeGreaterThan(0)
}

async function advance() {
  fireEvent.click(continueButton())
  await waitFor(() => expect(trackEvent).toHaveBeenCalled())
}

const noWebsiteCheckbox = () =>
  screen.getByRole('checkbox', { name: /i don.t have a website yet/i })

const DEFAULT_GOALS = 'More qualified inquiries from the website.'

/** Step 1 (focus + timing) and step 2 (links + goals), then on to contact. */
async function completeToContact(
  options: { link?: boolean; goals?: string } = {},
) {
  const { link = true, goals = DEFAULT_GOALS } = options
  // 1 focus (optional) + timing
  fireEvent.click(screen.getByRole('radio', { name: /in 1–3 months/i }))
  await advance()
  // 2 business: links + goals
  if (link) {
    fireEvent.change(screen.getByLabelText(/^website$/i), {
      target: { value: 'https://example.com' },
    })
  }
  fireEvent.change(screen.getByLabelText(/your goals/i), {
    target: { value: goals },
  })
  await advance()
}

function fillContact() {
  fireEvent.change(screen.getByLabelText(/first name/i), {
    target: { value: 'Jordan' },
  })
  fireEvent.change(screen.getByLabelText(/last name/i), {
    target: { value: 'Ramirez' },
  })
  fireEvent.change(screen.getByLabelText(/^email$/i), {
    target: { value: 'jordan@example.com' },
  })
}

describe('WaitlistForm (stepped flow)', () => {
  const fetchSpy = jest.spyOn(global, 'fetch')

  beforeEach(() => {
    jest.clearAllMocks()
    fetchSpy.mockReset()
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.history.replaceState(
      {},
      '',
      '/waitlist?focus=website&utm_source=instagram&utm_medium=social',
    )
  })

  it('opens on the focus step with the ?focus= prefill and reports view events', () => {
    const { container } = render(<WaitlistForm initialFocus={['website']} />)

    const form = container.querySelector('form#waitlist')
    expect(form).toHaveAttribute('name', 'waitlist')
    expect(form).toHaveAttribute(
      'action',
      expect.stringMatching(/^https:\/\/formspree\.io\/f\//),
    )
    expect(form).toHaveAttribute('data-step', 'focus')
    expectStep(1)
    expect(stepHeading()).toMatch(/what should prism help with\?/i)
    expect(screen.getByRole('checkbox', { name: /website/i })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /content/i })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /ads/i })).not.toBeChecked()

    expect(container.querySelector('input[name="_subject"]')).toHaveValue(
      'New Prism waitlist application',
    )
    expect(container.querySelector('input[name="form_key"]')).toHaveValue(
      'waitlist',
    )
    expect(container.querySelector('input[name="_gotcha"]')).toBeInTheDocument()

    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_form_view',
      expect.objectContaining({
        form_name: 'waitlist',
        prefilled_focus: 'website',
      }),
    )
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_step_view',
      expect.objectContaining({ step: 1, step_name: 'focus' }),
    )
  })

  it('renders card choices with clean names, the shared service promises, and a spectrum progress bar', async () => {
    const { container } = render(<WaitlistForm initialFocus={['content']} />)

    // Names stay exactly the option label; the service promise is the
    // accessible description, so screen readers and tests get both cleanly.
    for (const service of PRISM_SERVICES) {
      const checkbox = screen.getByRole('checkbox', { name: service.name })
      expect(checkbox).toHaveAccessibleDescription(service.navDescription)
      expect(checkbox.closest('label')).toBeInTheDocument()
    }
    expect(screen.getByRole('checkbox', { name: 'Content' })).toBeChecked()
    // AEO leads the list, then the other services, then "Not sure yet".
    expect(
      screen
        .getAllByRole('checkbox')
        .map((checkbox) => checkbox.getAttribute('value')),
    ).toEqual(['aeo', 'website', 'content', 'ads', 'not-sure'])
    // "Not sure yet" sits after the services with its own one-liner.
    const notSure = screen.getByRole('checkbox', { name: 'Not sure yet' })
    expect(notSure).toHaveAttribute('value', 'not-sure')
    expect(notSure).toHaveAccessibleDescription(/where to start/i)
    expect(notSure).not.toBeChecked()

    const progress = container.querySelector('[data-waitlist-progress]')
    expect(progress).toHaveAttribute('aria-label', 'Step 1 of 3')
    const segments = container.querySelectorAll('[data-waitlist-progress] > li')
    expect(segments).toHaveLength(3)
    expect(Array.from(segments).map((segment) => segment.textContent)).toEqual([
      'Step 1: Focus',
      'Step 2: Business',
      'Step 3: Contact',
    ])
    expect(
      Array.from(segments).map((segment) => segment.getAttribute('data-state')),
    ).toEqual(['current', 'upcoming', 'upcoming'])
    expect(segments[0]).toHaveAttribute('aria-current', 'step')

    // Step 1 has no Back; pressing Continue never steals focus from a field
    // (a blur error would shift the button out from under the pointer).
    expect(
      screen.queryByRole('button', { name: /^back$/i }),
    ).not.toBeInTheDocument()
    expect(fireEvent.mouseDown(continueButton())).toBe(false)

    fireEvent.click(screen.getByRole('radio', { name: /as soon as possible/i }))
    await advance()
    expect(
      Array.from(
        container.querySelectorAll('[data-waitlist-progress] > li'),
      ).map((segment) => segment.getAttribute('data-state')),
    ).toEqual(['complete', 'current', 'upcoming'])
    expect(screen.getByRole('button', { name: /^back$/i })).toHaveAttribute(
      'type',
      'button',
    )
    expect(continueButton()).toHaveAttribute('type', 'submit')
  })

  it('requires a timing choice before leaving step 1 and reports the error', async () => {
    render(<WaitlistForm />)
    expect(
      screen.getByRole('heading', { name: /when do you want to start\?/i }),
    ).toBeInTheDocument()

    const timing = screen.getByRole('group', { name: /when do you want to start/i })
    expect(timing).toHaveAccessibleDescription('Choose one start time to continue.')
    const firstOption = screen.getByRole('radio', { name: 'As soon as possible' })
    expect(firstOption).toBeRequired()
    expect(firstOption).not.toBeChecked()

    fireEvent.click(continueButton())

    expect(
      await screen.findByText(/choose a start time, or select/i),
    ).toBeInTheDocument()
    expect(firstOption).toHaveFocus()
    expect(stepHeading()).toMatch(/what should prism help with\?/i)
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_validation_error',
      expect.objectContaining({
        step: 1,
        step_name: 'focus',
        field_name: 'start_timing',
      }),
    )
    expect(trackEvent).not.toHaveBeenCalledWith(
      'waitlist_step_complete',
      expect.objectContaining({ step: 1 }),
    )
  })

  it('names the live intake month beside the timing question only', async () => {
    render(<WaitlistForm />)
    const intakeMonth = getWaitlistIntakeMonth().month

    expectStep(1)
    expect(screen.getByText(/our next intake starts in/i)).toHaveTextContent(
      `Our next intake starts in ${intakeMonth}.`,
    )

    fireEvent.click(screen.getByRole('radio', { name: /as soon as possible/i }))
    await advance()
    expectStep(2)
    expect(
      screen.queryByText(/our next intake starts in/i),
    ).not.toBeInTheDocument()
  })

  it('validates the contact step inline and clears errors as the visitor types', async () => {
    render(<WaitlistForm />)
    await completeToContact()
    expect(stepHeading()).toMatch(/how do we reach you\?/i)

    fireEvent.click(submitButton())
    expect(await screen.findByText(/add your first name/i)).toBeInTheDocument()
    expect(
      screen.getByText(/add an email so we can reach you/i),
    ).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()

    fireEvent.input(screen.getByLabelText(/first name/i), {
      target: { value: 'Jordan' },
    })
    expect(screen.queryByText(/add your first name/i)).not.toBeInTheDocument()
    expect(stepHeading()).toMatch(/how do we reach you\?/i)
  })

  it('requires at least one link but accepts a social profile alone', async () => {
    render(<WaitlistForm />)
    await completeToContact({ link: false })

    expect(
      await screen.findByText(/add at least one link/i),
    ).toBeInTheDocument()
    expect(stepHeading()).toMatch(/tell us about your business\./i)
    expect(fetchSpy).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText(/social profile/i), {
      target: { value: 'https://instagram.com/example' },
    })
    await advance()
    expect(stepHeading()).toMatch(/how do we reach you\?/i)
  })

  it('requires goals on the business step', async () => {
    render(<WaitlistForm />)
    fireEvent.click(screen.getByRole('radio', { name: /in 1–3 months/i }))
    await advance()
    fireEvent.change(screen.getByLabelText(/^website$/i), {
      target: { value: 'https://example.com' },
    })
    fireEvent.click(continueButton())

    await waitFor(() =>
      expect(trackEvent).toHaveBeenCalledWith(
        'waitlist_validation_error',
        expect.objectContaining({
          step: 2,
          step_name: 'business',
          field_name: 'goals',
        }),
      ),
    )
    expect(stepHeading()).toMatch(/tell us about your business\./i)
    expect(screen.getByLabelText(/your goals/i)).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  it('walks Back without losing answers and lets Edit jump to step 1', async () => {
    render(<WaitlistForm />)
    await completeToContact()
    expectStep(3)
    expect(
      screen.getByText(/your answers/i).nextElementSibling,
    ).toHaveTextContent(/^In 1–3 months · example\.com$/)

    fireEvent.click(screen.getByRole('button', { name: /^back$/i }))
    expect(stepHeading()).toMatch(/tell us about your business\./i)
    expect(screen.getByLabelText(/^website$/i)).toHaveValue(
      'https://example.com',
    )
    expect(screen.getByLabelText(/your goals/i)).toHaveValue(DEFAULT_GOALS)

    await advance()
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }))
    expectStep(1)
  })

  it('submits every answer with attribution once, tracks success, and redirects', async () => {
    fetchSpy.mockResolvedValue(createMockResponse(true))
    render(<WaitlistForm initialFocus={['website']} />)

    fireEvent.click(screen.getByRole('checkbox', { name: /ads/i }))
    await completeToContact()
    fillContact()
    fireEvent.click(submitButton())

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1)
      expect(pushMock).toHaveBeenCalledWith('/waitlist/thank-you')
    })

    const [, options] = fetchSpy.mock.calls[0] as [
      RequestInfo | URL,
      RequestInit,
    ]
    expect(options.method).toBe('POST')
    expect(options.headers).toMatchObject({ Accept: 'application/json' })
    const formData = options.body as FormData
    expect(formData.get('first_name')).toBe('Jordan')
    expect(formData.get('last_name')).toBe('Ramirez')
    expect(formData.get('email')).toBe('jordan@example.com')
    expect(formData.get('link_website')).toBe('https://example.com')
    expect(formData.get('goals')).toMatch(/qualified inquiries/)
    expect(formData.get('start_timing')).toBe('1_3_months')
    expect(formData.getAll('focus[]')).toEqual(['website', 'ads'])
    expect(formData.has('focus_other')).toBe(false)
    expect(formData.has('no_website')).toBe(false)
    expect(screen.queryByLabelText(/something else/i)).not.toBeInTheDocument()
    expect(formData.get('form_name')).toBe('waitlist')
    expect(formData.get('form_key')).toBe('waitlist')
    expect(formData.get('site')).toBe('prism-site')
    expect(formData.get('utm_source')).toBe('instagram')
    expect(formData.get('landing_path')).toBe('/waitlist')
    expect(formData.get('submission_path')).toBe('/waitlist')

    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_form_start',
      expect.objectContaining({
        form_name: 'waitlist',
        step: 1,
        step_name: 'focus',
      }),
    )
    expect(
      trackEvent.mock.calls.filter(([name]) => name === 'waitlist_form_start'),
    ).toHaveLength(1)
    for (const [step, stepName] of [
      [1, 'focus'],
      [2, 'business'],
      [3, 'contact'],
    ] as const) {
      expect(trackEvent).toHaveBeenCalledWith(
        'waitlist_step_view',
        expect.objectContaining({ step, step_name: stepName }),
      )
      expect(trackEvent).toHaveBeenCalledWith(
        'waitlist_step_complete',
        expect.objectContaining({ step, step_name: stepName }),
      )
    }
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_submit_attempt',
      expect.objectContaining({ form_name: 'waitlist' }),
    )
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_submit_success',
      expect.objectContaining({ form_name: 'waitlist', focus_count: 2 }),
    )
    expect(trackFormSubmission).toHaveBeenCalledWith(
      'waitlist',
      'waitlist_page',
      {
        lead_type: 'waitlist',
        transaction_id: formData.get('submission_id'),
        conversionMode: 'immediate',
      },
    )
    expect(formData.get('submission_id')).toMatch(/^waitlist-[a-f0-9-]{36}$/)
    expect(window.sessionStorage.getItem(WAITLIST_DRAFT_STORAGE_KEY)).toBeNull()
  })

  it('keeps the visitor on the last step and reports the error when Formspree fails', async () => {
    fetchSpy.mockResolvedValue(createMockResponse(false))
    render(<WaitlistForm />)
    await completeToContact({ goals: 'Grow.' })
    fillContact()

    fireEvent.click(submitButton())

    expect(await screen.findByText(/try again/i)).toBeInTheDocument()
    expect(pushMock).not.toHaveBeenCalled()
    expect(trackFormSubmission).not.toHaveBeenCalled()
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_submit_error',
      expect.objectContaining({ reason: 'non_ok_response', status: 500 }),
    )
  })

  it('reuses the receipt id on a retry and never reposts after acceptance', async () => {
    fetchSpy
      .mockResolvedValueOnce(createMockResponse(false))
      .mockResolvedValue(createMockResponse(true))
    render(<WaitlistForm />)
    await completeToContact({ goals: 'A new site.' })
    fillContact()
    fireEvent.click(submitButton())
    expect(await screen.findByText(/try again/i)).toBeInTheDocument()
    expect(trackFormSubmission).not.toHaveBeenCalled()
    const firstId = (fetchSpy.mock.calls[0][1]?.body as FormData).get(
      'submission_id',
    )

    fireEvent.click(submitButton())
    await waitFor(() => expect(pushMock).toHaveBeenCalled())
    expect(
      (fetchSpy.mock.calls[1][1]?.body as FormData).get('submission_id'),
    ).toBe(firstId)
    fireEvent.click(submitButton())
    await waitFor(() => expect(pushMock).toHaveBeenCalledTimes(2))
    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(trackFormSubmission).toHaveBeenCalledTimes(1)
    expect(trackFormSubmission.mock.invocationCallOrder[0]).toBeLessThan(
      pushMock.mock.invocationCallOrder[0],
    )
  })

  it('retains the receipt id when a failed submission draft is restored', async () => {
    fetchSpy
      .mockResolvedValueOnce(createMockResponse(false))
      .mockResolvedValue(createMockResponse(true))
    const { unmount } = render(<WaitlistForm />)
    await completeToContact({ goals: 'A new site.' })
    fillContact()
    fireEvent.click(submitButton())
    expect(await screen.findByText(/try again/i)).toBeInTheDocument()
    const firstId = (fetchSpy.mock.calls[0][1]?.body as FormData).get(
      'submission_id',
    )
    unmount()
    render(<WaitlistForm />)
    fireEvent.click(submitButton())
    await waitFor(() => expect(pushMock).toHaveBeenCalled())
    expect(
      (fetchSpy.mock.calls[1][1]?.body as FormData).get('submission_id'),
    ).toBe(firstId)
  })

  it('does not count network failures as leads', async () => {
    fetchSpy.mockRejectedValueOnce(new Error('offline'))
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    render(<WaitlistForm />)
    await completeToContact({ goals: 'A new site.' })
    fillContact()
    fireEvent.click(submitButton())
    expect(await screen.findByText(/try again/i)).toBeInTheDocument()
    expect(trackFormSubmission).not.toHaveBeenCalled()
    expect(pushMock).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it('restores a same-tab draft on reload and reports exactly one step view, for the restored step', async () => {
    const { unmount } = render(<WaitlistForm />)
    fireEvent.click(screen.getByRole('radio', { name: /just exploring/i }))
    await advance()
    fireEvent.change(screen.getByLabelText(/^website$/i), {
      target: { value: 'https://example.com' },
    })
    unmount()
    trackEvent.mockClear()

    render(<WaitlistForm />)
    expectStep(2)
    expect(screen.getByLabelText(/^website$/i)).toHaveValue(
      'https://example.com',
    )
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_form_view',
      expect.objectContaining({ resumed_step: 2 }),
    )

    const stepViews = trackEvent.mock.calls.filter(
      ([name]) => name === 'waitlist_step_view',
    )
    expect(stepViews).toHaveLength(1)
    expect(stepViews[0][1]).toMatchObject({ step: 2, step_name: 'business' })
    expect(trackEvent).not.toHaveBeenCalledWith(
      'waitlist_step_view',
      expect.objectContaining({ step: 1 }),
    )
  })

  it('clears the shared link error when a sibling link field is filled', async () => {
    render(<WaitlistForm />)
    await completeToContact({ link: false })
    expect(
      await screen.findByText(/add at least one link/i),
    ).toBeInTheDocument()

    fireEvent.input(screen.getByLabelText(/anything else/i), {
      target: { value: 'https://dribbble.com/example' },
    })

    expect(screen.queryByText(/add at least one link/i)).not.toBeInTheDocument()
    expect(screen.getByLabelText(/^website$/i)).not.toHaveAttribute(
      'aria-invalid',
      'true',
    )

    await advance()
    expect(stepHeading()).toMatch(/how do we reach you\?/i)
  })

  it('treats "Not sure yet" as exclusive with the services and submits it in focus[]', async () => {
    fetchSpy.mockResolvedValue(createMockResponse(true))
    render(<WaitlistForm initialFocus={['website', 'ads']} />)

    const notSure = screen.getByRole('checkbox', { name: 'Not sure yet' })
    fireEvent.click(notSure)
    expect(notSure).toBeChecked()
    expect(
      screen.getByRole('checkbox', { name: 'Website Design' }),
    ).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Ads' })).not.toBeChecked()

    // Picking a service again clears "Not sure yet".
    fireEvent.click(screen.getByRole('checkbox', { name: 'Content' }))
    expect(screen.getByRole('checkbox', { name: 'Content' })).toBeChecked()
    expect(notSure).not.toBeChecked()

    fireEvent.click(notSure)
    await completeToContact({ goals: 'Help us pick where to start.' })
    expect(
      screen.getByText(/your answers/i).nextElementSibling,
    ).toHaveTextContent(/^Not sure yet · In 1–3 months · example\.com$/)
    fillContact()
    fireEvent.click(submitButton())

    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith('/waitlist/thank-you'),
    )
    const [, options] = fetchSpy.mock.calls[0] as [
      RequestInfo | URL,
      RequestInit,
    ]
    expect((options.body as FormData).getAll('focus[]')).toEqual(['not-sure'])
    // focus_count stays the number of services (0-4), so "not sure" is 0.
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_submit_success',
      expect.objectContaining({ form_name: 'waitlist', focus_count: 0 }),
    )
    // The ?focus= hand-off is unchanged.
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_form_view',
      expect.objectContaining({ prefilled_focus: 'website,ads' }),
    )
  })

  it('prefills AEO from ?focus=aeo and submits it as a service focus', async () => {
    fetchSpy.mockResolvedValue(createMockResponse(true))
    window.history.replaceState({}, '', '/waitlist?focus=aeo')
    render(<WaitlistForm initialFocus={['aeo']} />)

    expect(screen.getByRole('checkbox', { name: 'AEO' })).toBeChecked()
    for (const name of ['Website Design', 'Content', 'Ads', 'Not sure yet']) {
      expect(screen.getByRole('checkbox', { name })).not.toBeChecked()
    }
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_form_view',
      expect.objectContaining({
        form_name: 'waitlist',
        prefilled_focus: 'aeo',
      }),
    )

    fireEvent.click(screen.getByRole('checkbox', { name: 'Website Design' }))
    await completeToContact({
      goals: 'Show up when patients ask ChatGPT for a dentist.',
    })
    fillContact()
    fireEvent.click(submitButton())

    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith('/waitlist/thank-you'),
    )
    const [, options] = fetchSpy.mock.calls[0] as [
      RequestInfo | URL,
      RequestInit,
    ]
    // The prefilled focus first, then the one the visitor added.
    expect((options.body as FormData).getAll('focus[]')).toEqual([
      'aeo',
      'website',
    ])
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_submit_success',
      expect.objectContaining({ form_name: 'waitlist', focus_count: 2 }),
    )
  })

  it('lets an owner with no website pass the business step and submits no_website=yes', async () => {
    fetchSpy.mockResolvedValue(createMockResponse(true))
    render(<WaitlistForm />)
    await completeToContact({ link: false, goals: 'A first website.' })

    // Stuck without a link at first, with a pointer to the escape hatch.
    expect(
      await screen.findByText(/add at least one link, or check the box below/i),
    ).toBeInTheDocument()
    expect(noWebsiteCheckbox()).not.toBeChecked()

    expect(fireEvent.mouseDown(noWebsiteCheckbox().closest('label')!)).toBe(
      false,
    )
    fireEvent.click(noWebsiteCheckbox())

    expect(noWebsiteCheckbox()).toBeChecked()
    expect(screen.queryByText(/add at least one link/i)).not.toBeInTheDocument()
    expect(screen.getByLabelText(/^website$/i)).toBeDisabled()
    expect(screen.getByLabelText(/^website$/i)).not.toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByText(/that.s what we build/i)).toBeInTheDocument()
    // The other links stay optional and editable.
    expect(screen.getByLabelText(/social profile/i)).toBeEnabled()
    expect(screen.getByLabelText(/anything else/i)).toBeEnabled()

    await advance()
    expect(stepHeading()).toMatch(/how do we reach you\?/i)
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_step_complete',
      expect.objectContaining({ step: 2, step_name: 'business' }),
    )
    expect(
      screen.getByText(/your answers/i).nextElementSibling,
    ).toHaveTextContent(/· No website yet$/)

    fillContact()
    fireEvent.click(submitButton())

    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith('/waitlist/thank-you'),
    )
    const [, options] = fetchSpy.mock.calls[0] as [
      RequestInfo | URL,
      RequestInit,
    ]
    const formData = options.body as FormData
    expect(formData.get('no_website')).toBe('yes')
    expect(formData.get('link_website')).toBe('')
    expect(formData.get('link_social')).toBe('')
    expect(formData.get('goals')).toBe('A first website.')
  })

  it('brings the link rule back when the no-website box is unchecked', async () => {
    render(<WaitlistForm />)
    await completeToContact({ link: false })
    expect(
      await screen.findByText(/add at least one link/i),
    ).toBeInTheDocument()

    fireEvent.click(noWebsiteCheckbox())
    expect(screen.queryByText(/add at least one link/i)).not.toBeInTheDocument()

    fireEvent.click(noWebsiteCheckbox())
    expect(screen.getByLabelText(/^website$/i)).toBeEnabled()

    fireEvent.click(continueButton())
    expect(
      await screen.findByText(/add at least one link/i),
    ).toBeInTheDocument()
    expect(stepHeading()).toMatch(/tell us about your business\./i)
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_validation_error',
      expect.objectContaining({
        step: 2,
        step_name: 'business',
        field_name: 'link_website',
      }),
    )
  })

  it('restores the no-website answer from a same-tab draft', async () => {
    const { unmount } = render(<WaitlistForm />)
    await completeToContact({ link: false })
    fireEvent.click(noWebsiteCheckbox())
    unmount()

    render(<WaitlistForm />)
    expectStep(2)
    expect(noWebsiteCheckbox()).toBeChecked()
    expect(screen.getByLabelText(/^website$/i)).toBeDisabled()
  })

  it('prefills timing and the business website from a prefilled link, never personal details', async () => {
    render(
      <WaitlistForm
        initialFocus={['aeo']}
        initialTiming="1_3_months"
        initialWebsite="example.com"
      />,
    )
    expect(trackEvent).toHaveBeenCalledWith(
      'waitlist_form_view',
      expect.objectContaining({
        prefilled_focus: 'aeo',
        prefilled_fields: 'focus,timing,website',
      }),
    )
    // The visitor still walks every step, with the timing preselected.
    expect(screen.getByRole('radio', { name: /in 1–3 months/i })).toBeChecked()
    await advance()
    expectStep(2)
    expect(screen.getByLabelText(/^website$/i)).toHaveValue('example.com')
    fireEvent.change(screen.getByLabelText(/your goals/i), {
      target: { value: 'Grow.' },
    })
    await advance()
    expectStep(3)
    expect(screen.getByLabelText(/first name/i)).toHaveValue('')
    expect(screen.getByLabelText(/^email$/i)).toHaveValue('')
  })

  it('adapts microcopy across steps, supports one-tap goal starters, and writes a session receipt', async () => {
    fetchSpy.mockResolvedValue(createMockResponse(true))
    render(<WaitlistForm initialFocus={['aeo']} />)

    // Step 1 acknowledges the URL prefill warmly and responds to the chosen
    // start window without duplicating the intake lead.
    expect(
      screen.getByText(
        /AEO is selected\. You can change your services below\./i,
      ),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /as soon as possible/i }))
    expect(screen.getByText(/prioritize urgent launches/i)).toBeInTheDocument()

    // Step 2 explains what Prism checks for AEO and offers goal starters.
    await advance()
    expect(
      screen.getByText(/One link lets us check how AI engines/i),
    ).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/^website$/i), {
      target: { value: 'https://example.com' },
    })
    const starter = screen.getByRole('button', {
      name: /Show up in ChatGPT & Perplexity\./i,
    })
    fireEvent.click(starter)
    expect(starter).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText(/your goals/i)).toHaveValue(
      'Show up in ChatGPT & Perplexity.',
    )

    // Step 3 connects contact details to the chosen service.
    await advance()
    expect(
      screen.getByText(/Last step\. .*reply about your AEO inquiry/i),
    ).toBeInTheDocument()
    fillContact()

    fireEvent.click(submitButton())
    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith('/waitlist/thank-you'),
    )

    const receiptRaw = window.sessionStorage.getItem(
      WAITLIST_RECEIPT_STORAGE_KEY,
    )
    expect(receiptRaw).not.toBeNull()
    expect(JSON.parse(receiptRaw as string)).toMatchObject({
      firstName: 'Jordan',
      focus: ['aeo'],
      timing: 'asap',
    })
  })
})
