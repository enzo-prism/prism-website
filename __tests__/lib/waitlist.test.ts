import {
  CAPACITY_MESSAGE,
  getWaitlistIntakeDate,
  getWaitlistIntakeMonth,
  isWaitlistFocus,
  isWaitlistFocusChoice,
  parseWaitlistFocus,
  WAITLIST_FOCUS_CHOICES,
  WAITLIST_FOCUS_HREFS,
  WAITLIST_FOCUS_NOT_SURE,
  WAITLIST_FOCUS_OPTIONS,
  WAITLIST_NO_WEBSITE_FIELD,
  WAITLIST_EARLIEST_INTAKE,
  WAITLIST_NO_WEBSITE_VALUE,
} from '@/lib/waitlist'

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

describe('getWaitlistIntakeMonth', () => {
  it('names the next calendar month once past the booked-through floor', () => {
    expect(getWaitlistIntakeMonth(new Date(2027, 8, 15))).toEqual({
      month: 'October',
      year: 2027,
    })
    expect(getWaitlistIntakeMonth(new Date(2027, 3, 1))).toEqual({
      month: 'May',
      year: 2027,
    })
  })

  it('holds at March 2027 while everything through February is fully booked', () => {
    expect(WAITLIST_EARLIEST_INTAKE).toEqual(new Date(2027, 2, 1))
    for (const date of [
      new Date(2026, 11, 21),
      new Date(2026, 11, 31, 23, 59, 59),
      new Date(2027, 0, 1),
      new Date(2027, 1, 1),
      new Date(2027, 1, 28, 23, 59, 59),
    ]) {
      expect(getWaitlistIntakeMonth(date)).toEqual({
        month: 'March',
        year: 2027,
      })
    }
  })

  it('moves on to April once March arrives', () => {
    expect(getWaitlistIntakeMonth(new Date(2027, 2, 1))).toEqual({
      month: 'April',
      year: 2027,
    })
  })

  it('rolls December over to January of the next year', () => {
    expect(getWaitlistIntakeMonth(new Date(2027, 11, 1))).toEqual({
      month: 'January',
      year: 2028,
    })
    expect(getWaitlistIntakeMonth(new Date(2027, 11, 31, 23, 59, 59))).toEqual(
      {
        month: 'January',
        year: 2028,
      },
    )
  })

  it('maps every month of a year past the floor to its successor', () => {
    for (let monthIndex = 0; monthIndex < 12; monthIndex += 1) {
      const intake = getWaitlistIntakeMonth(new Date(2028, monthIndex, 10))
      expect(intake.month).toBe(MONTH_NAMES[(monthIndex + 1) % 12])
      expect(intake.year).toBe(monthIndex === 11 ? 2029 : 2028)
    }
  })

  it('defaults to the current date', () => {
    const now = new Date()
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    const expected = next < WAITLIST_EARLIEST_INTAKE ? WAITLIST_EARLIEST_INTAKE : next
    expect(getWaitlistIntakeMonth()).toEqual({
      month: MONTH_NAMES[expected.getMonth()],
      year: expected.getFullYear(),
    })
  })

  it('returns a copy of the floor, never the shared constant', () => {
    const intake = getWaitlistIntakeDate(new Date(2026, 9, 23))
    expect(intake).toEqual(WAITLIST_EARLIEST_INTAKE)
    expect(intake).not.toBe(WAITLIST_EARLIEST_INTAKE)
  })
})

describe('CAPACITY_MESSAGE', () => {
  it('keeps the demand headline terminated and the intake leads open for the live month', () => {
    expect(CAPACITY_MESSAGE.eyebrow).toBe('In high demand')
    expect(CAPACITY_MESSAGE.headline).toMatch(/\.$/)
    // The leads end where `<WaitlistIntakeMonth />` begins; a stray period
    // here would print before the month ("in . October").
    expect(CAPACITY_MESSAGE.intakeLead).not.toMatch(/[.!?]$/)
    expect(CAPACITY_MESSAGE.nextIntakeLead).not.toMatch(/[.!?]$/)
    expect(CAPACITY_MESSAGE.intakeTail).toMatch(/\.$/)
  })
})

describe('waitlist focus choices', () => {
  it('adds "Not sure yet" after the four services, AEO first', () => {
    expect(WAITLIST_FOCUS_OPTIONS).toEqual([
      { value: 'aeo', label: 'AEO' },
      { value: 'website', label: 'Website Design' },
      { value: 'content', label: 'Content' },
      { value: 'ads', label: 'Ads' },
    ])
    expect(WAITLIST_FOCUS_CHOICES).toEqual([
      ...WAITLIST_FOCUS_OPTIONS,
      { value: 'not-sure', label: 'Not sure yet' },
    ])
    expect(WAITLIST_FOCUS_NOT_SURE).toBe('not-sure')
  })

  it('keeps "Not sure yet" a form answer, never a service hand-off', () => {
    expect(isWaitlistFocusChoice('not-sure')).toBe(true)
    expect(isWaitlistFocusChoice('website')).toBe(true)
    expect(isWaitlistFocusChoice('bogus')).toBe(false)
    expect(isWaitlistFocus('not-sure')).toBe(false)
    expect(parseWaitlistFocus('not-sure,ads')).toEqual(['ads'])
    expect(Object.keys(WAITLIST_FOCUS_HREFS)).toEqual([
      'website',
      'content',
      'ads',
      'aeo',
    ])
  })

  it('accepts AEO as a service focus from the query string', () => {
    expect(isWaitlistFocus('aeo')).toBe(true)
    expect(isWaitlistFocusChoice('aeo')).toBe(true)
    expect(parseWaitlistFocus('website,aeo')).toEqual(['website', 'aeo'])
    expect(parseWaitlistFocus(['aeo', 'bogus'])).toEqual(['aeo'])
    expect(WAITLIST_FOCUS_HREFS.aeo).toBe('/waitlist?focus=aeo')
  })

  it('names the no-website Formspree field', () => {
    expect(WAITLIST_NO_WEBSITE_FIELD).toBe('no_website')
    expect(WAITLIST_NO_WEBSITE_VALUE).toBe('yes')
  })
})
