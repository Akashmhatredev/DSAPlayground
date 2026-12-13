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

// The animation library is fetched the first time a picture actually moves.
// A learner who has asked for less motion never downloads it, and a page
// that shows a visualizer does not wait for it before drawing.
let library = null
let loading = null

/** Fetches the animation library, once, and resolves to it. */
export function loadGsap() {
  if (library) return Promise.resolve(library)
  loading ??= import('gsap').then((module) => {
    library = module.gsap ?? module.default
    return library
  })
  return loading
}

/** The animation library if it has already been fetched, otherwise null. */
export function loadedGsap() {
  return library
}
