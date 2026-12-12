// Whether the pictures may move.
//
// When a learner has asked their device for less motion, a visualizer changes
// from one step to the next at once, with no animation. Everything it shows
// is the same; only the movement between steps is left out.
export function canAnimate() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}
