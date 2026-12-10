import { vi } from 'vitest'

// jsdom has no layout, so it does not implement scrolling and logs a
// "not implemented" notice each time the router scrolls after a navigation.
// A stub keeps the test output readable and lets tests assert on scrolling.
window.scrollTo = vi.fn()
