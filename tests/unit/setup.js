import { vi } from 'vitest'

// jsdom has no layout, so it does not implement scrolling and logs a
// "not implemented" notice each time the router scrolls after a navigation.
// A stub keeps the test output readable and lets tests assert on scrolling.
window.scrollTo = vi.fn()

// jsdom knows the <dialog> element but not its methods. These stand-ins do the
// two things the app relies on: switching the `open` state, and firing "close"
// when a dialog shuts. What only a real browser does (trapping focus, making
// the page behind inert, closing on Escape) is checked in a real browser.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
  }

  HTMLDialogElement.prototype.close = function close() {
    if (!this.hasAttribute('open')) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
