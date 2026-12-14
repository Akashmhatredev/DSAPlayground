// The step player: play, pause, step, seek and speed for any trace.
//
// It knows nothing about algorithms or pictures. It holds a position in a list
// of steps and moves it. Because every step is a full snapshot, moving
// backwards is exactly as easy as moving forwards.
import { computed, onScopeDispose, ref, toValue, watch } from 'vue'

/** The speeds a learner can choose, with how long each step stays on screen. */
export const SPEEDS = Object.freeze([
  { id: 'slow', label: 'Slow', interval: 2600 },
  { id: 'normal', label: 'Normal', interval: 1500 },
  { id: 'fast', label: 'Fast', interval: 650 },
  { id: 'faster', label: 'Very fast', interval: 250 },
])

export const DEFAULT_SPEED = 'normal'

/**
 * `source` is the list of steps: an array, a ref to one, or a function
 * returning one. When it is replaced (a new input was run), the player goes
 * back to the first step and stops. `speeds` replaces the usual choice of
 * speeds, for a player whose steps are much shorter than usual.
 */
export function useStepPlayer(source, { speeds = SPEEDS, initial = DEFAULT_SPEED } = {}) {
  const index = ref(0)
  const playing = ref(false)
  const speed = ref(initial)

  const total = computed(() => toValue(source)?.length ?? 0)
  const last = computed(() => Math.max(total.value - 1, 0))
  const atStart = computed(() => index.value === 0)
  const atEnd = computed(() => index.value >= last.value)
  const step = computed(() => toValue(source)?.[index.value] ?? null)

  let timer = null

  function clearTimer() {
    clearTimeout(timer)
    timer = null
  }

  function schedule() {
    clearTimer()
    const { interval } = speeds.find((candidate) => candidate.id === speed.value)
    timer = setTimeout(advance, interval)
  }

  function advance() {
    if (!playing.value) return
    index.value = Math.min(index.value + 1, last.value)
    // Playing stops by itself on the last step.
    if (atEnd.value) pause()
    else schedule()
  }

  /** Starts playing from here, or from the beginning if this is the last step. */
  function play() {
    if (total.value < 2) return
    if (atEnd.value) index.value = 0
    playing.value = true
    schedule()
  }

  function pause() {
    playing.value = false
    clearTimer()
  }

  function toggle() {
    if (playing.value) pause()
    else play()
  }

  // Stepping by hand always stops the automatic play first: the learner has taken over.
  function next() {
    pause()
    if (!atEnd.value) index.value += 1
  }

  function previous() {
    pause()
    if (!atStart.value) index.value -= 1
  }

  /** Jumps to a step by its position, counting from 0. Positions outside the trace are pulled in. */
  function seek(position) {
    pause()
    const wanted = Number.isFinite(position) ? Math.round(position) : 0
    index.value = Math.min(Math.max(wanted, 0), last.value)
  }

  function reset() {
    pause()
    index.value = 0
  }

  /** Changes the speed. While playing, the new speed applies from the current step. */
  function setSpeed(id) {
    if (!speeds.some((candidate) => candidate.id === id)) return
    speed.value = id
    if (playing.value) schedule()
  }

  // A new trace starts from its first step, stopped.
  watch(() => toValue(source), reset)

  // Nothing should run on unseen while the tab is in the background.
  function onVisibility() {
    if (document.hidden) pause()
  }
  document.addEventListener('visibilitychange', onVisibility)

  onScopeDispose(() => {
    clearTimer()
    document.removeEventListener('visibilitychange', onVisibility)
  })

  return { index, playing, speed, total, atStart, atEnd, step, play, pause, toggle, next, previous, seek, reset, setSpeed }
}
