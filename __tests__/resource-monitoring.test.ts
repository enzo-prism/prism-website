import { addBreadcrumb } from '@/utils/sentry-helpers'
import { trackResourceLoadingPerformance } from '@/utils/performance-monitoring'

jest.mock('@/utils/sentry-helpers', () => ({
  addBreadcrumb: jest.fn(),
  isSentryInitialized: () => true,
}))

const original = window.performance.getEntriesByType

beforeEach(() => {
  jest.mocked(addBreadcrumb).mockClear()
  window.performance.getEntriesByType = jest.fn(() => [
    { name: '/slow.js', duration: 1500, transferSize: 10 },
  ]) as unknown as typeof original
})

afterEach(() => {
  window.performance.getEntriesByType = original
  Reflect.deleteProperty(document, 'readyState')
})

const setReadyState = (value: DocumentReadyState) =>
  Object.defineProperty(document, 'readyState', { configurable: true, value })

it('reports slow resources when the page has already loaded', () => {
  setReadyState('complete')
  trackResourceLoadingPerformance()
  expect(addBreadcrumb).toHaveBeenCalledTimes(1)
})

it('waits for the load event when the page is still loading', () => {
  setReadyState('interactive')
  trackResourceLoadingPerformance()
  expect(addBreadcrumb).not.toHaveBeenCalled()
  window.dispatchEvent(new Event('load'))
  expect(addBreadcrumb).toHaveBeenCalledTimes(1)
})
