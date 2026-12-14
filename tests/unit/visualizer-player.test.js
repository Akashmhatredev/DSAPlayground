// The step player, with the clock under the test's control.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { DEFAULT_SPEED, SPEEDS, useStepPlayer } from '@/visualizers/player'

const interval = (id) => SPEEDS.find((speed) => speed.id === id).interval
const stepsOf = (count) => Array.from({ length: count }, (unused, index) => ({ note: `Step ${index + 1}` }))

let scope

/** A player on `count` steps, inside a scope that is thrown away after each test. */
function playerWith(count = 5) {
  const steps = ref(stepsOf(count))
  scope = effectScope()
  const player = scope.run(() => useStepPlayer(steps))
  return { player, steps }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  scope?.stop()
  vi.useRealTimers()
})

describe('useStepPlayer: where it starts', () => {
  it('starts on the first step, stopped, at normal speed', () => {
    const { player } = playerWith(5)

    expect(player.index.value).toBe(0)
    expect(player.playing.value).toBe(false)
    expect(player.speed.value).toBe(DEFAULT_SPEED)
    expect(player.total.value).toBe(5)
    expect(player.step.value).toEqual({ note: 'Step 1' })
    expect([player.atStart.value, player.atEnd.value]).toEqual([true, false])
  })

  it('offers three speeds, the slowest first', () => {
    expect(SPEEDS.map((speed) => speed.id)).toEqual(['slow', 'normal', 'fast', 'faster'])
    expect(interval('slow')).toBeGreaterThan(interval('normal'))
    expect(interval('normal')).toBeGreaterThan(interval('fast'))
    expect(interval('fast')).toBeGreaterThan(interval('faster'))
  })

  it('copes with no steps at all', () => {
    const { player } = playerWith(0)

    expect(player.total.value).toBe(0)
    expect(player.step.value).toBeNull()
    player.play()
    player.next()
    player.previous()
    expect(player.index.value).toBe(0)
    expect(player.playing.value).toBe(false)
  })
})

describe('useStepPlayer: stepping by hand', () => {
  it('moves forward one step at a time and stops at the last step', () => {
    const { player } = playerWith(3)

    player.next()
    expect(player.index.value).toBe(1)
    player.next()
    expect(player.index.value).toBe(2)
    expect(player.atEnd.value).toBe(true)
    player.next()
    expect(player.index.value).toBe(2)
  })

  it('moves backward one step at a time and stops at the first step', () => {
    const { player } = playerWith(3)
    player.seek(2)

    player.previous()
    expect(player.index.value).toBe(1)
    player.previous()
    player.previous()
    expect(player.index.value).toBe(0)
    expect(player.atStart.value).toBe(true)
  })

  it('shows the step it is on', () => {
    const { player } = playerWith(3)

    player.next()

    expect(player.step.value).toEqual({ note: 'Step 2' })
  })

  it('jumps to any step', () => {
    const { player } = playerWith(5)

    player.seek(3)

    expect(player.index.value).toBe(3)
  })

  it.each([
    ['past the end', 99, 4],
    ['before the start', -5, 0],
    ['a position between two steps', 2.6, 3],
    ['something that is not a number', Number.NaN, 0],
  ])('pulls a jump to %s back inside the trace', (label, position, expected) => {
    const { player } = playerWith(5)

    player.seek(position)

    expect(player.index.value).toBe(expected)
  })

  it('goes back to the first step on reset', () => {
    const { player } = playerWith(5)
    player.seek(4)

    player.reset()

    expect(player.index.value).toBe(0)
    expect(player.playing.value).toBe(false)
  })
})

describe('useStepPlayer: playing', () => {
  it('advances one step each interval at the chosen speed', () => {
    const { player } = playerWith(5)

    player.play()
    expect(player.playing.value).toBe(true)
    expect(player.index.value).toBe(0)

    vi.advanceTimersByTime(interval('normal') - 1)
    expect(player.index.value).toBe(0)
    vi.advanceTimersByTime(1)
    expect(player.index.value).toBe(1)
    vi.advanceTimersByTime(interval('normal'))
    expect(player.index.value).toBe(2)
  })

  it('stops by itself on the last step', () => {
    const { player } = playerWith(3)

    player.play()
    vi.advanceTimersByTime(interval('normal') * 2)

    expect(player.index.value).toBe(2)
    expect(player.playing.value).toBe(false)

    vi.advanceTimersByTime(interval('normal') * 5)
    expect(player.index.value).toBe(2)
  })

  it('stops advancing when paused, and carries on from the same step when played again', () => {
    const { player } = playerWith(5)
    player.play()
    vi.advanceTimersByTime(interval('normal'))

    player.pause()
    vi.advanceTimersByTime(interval('normal') * 3)
    expect(player.index.value).toBe(1)
    expect(player.playing.value).toBe(false)

    player.play()
    vi.advanceTimersByTime(interval('normal'))
    expect(player.index.value).toBe(2)
  })

  it('toggles between playing and paused', () => {
    const { player } = playerWith(5)

    player.toggle()
    expect(player.playing.value).toBe(true)
    player.toggle()
    expect(player.playing.value).toBe(false)
  })

  it('starts again from the beginning when played on the last step', () => {
    const { player } = playerWith(3)
    player.seek(2)

    player.play()

    expect(player.index.value).toBe(0)
    expect(player.playing.value).toBe(true)
  })

  it('does not start playing a trace with a single step', () => {
    const { player } = playerWith(1)

    player.play()

    expect(player.playing.value).toBe(false)
  })

  it.each(['next', 'previous', 'reset'])('hands control to the learner when they press %s: playing stops', (action) => {
    const { player } = playerWith(5)
    player.play()
    vi.advanceTimersByTime(interval('normal'))

    player[action]()
    const position = player.index.value
    vi.advanceTimersByTime(interval('normal') * 3)

    expect(player.playing.value).toBe(false)
    expect(player.index.value).toBe(position)
  })

  it('stops playing when the learner jumps to a step', () => {
    const { player } = playerWith(5)
    player.play()

    player.seek(3)
    vi.advanceTimersByTime(interval('normal') * 3)

    expect(player.playing.value).toBe(false)
    expect(player.index.value).toBe(3)
  })
})

describe('useStepPlayer: speed', () => {
  it('plays faster at the fast speed and slower at the slow one', () => {
    const fast = playerWith(10).player
    fast.setSpeed('fast')
    fast.play()
    vi.advanceTimersByTime(interval('fast') * 3)
    expect(fast.index.value).toBe(3)
    scope.stop()

    const slow = playerWith(10).player
    slow.setSpeed('slow')
    slow.play()
    vi.advanceTimersByTime(interval('fast') * 3)
    expect(slow.index.value).toBe(0)
    vi.advanceTimersByTime(interval('slow'))
    expect(slow.index.value).toBe(1)
  })

  it('applies a change of speed while playing, from the step it is on', () => {
    const { player } = playerWith(10)
    player.play()
    vi.advanceTimersByTime(interval('normal'))
    expect(player.index.value).toBe(1)

    player.setSpeed('fast')
    expect(player.playing.value).toBe(true)
    vi.advanceTimersByTime(interval('fast'))
    expect(player.index.value).toBe(2)
    vi.advanceTimersByTime(interval('fast'))
    expect(player.index.value).toBe(3)
  })

  it('remembers a speed chosen while stopped', () => {
    const { player } = playerWith(10)

    player.setSpeed('slow')

    expect(player.speed.value).toBe('slow')
    expect(player.playing.value).toBe(false)
  })

  it('ignores a speed that does not exist', () => {
    const { player } = playerWith(10)

    player.setSpeed('ludicrous')

    expect(player.speed.value).toBe(DEFAULT_SPEED)
  })
})

describe('useStepPlayer: a new trace, a hidden tab, and tidying up', () => {
  it('goes back to the first step, stopped, when the steps are replaced', async () => {
    const { player, steps } = playerWith(5)
    player.play()
    vi.advanceTimersByTime(interval('normal') * 2)

    steps.value = stepsOf(3)
    await nextTick()

    expect(player.index.value).toBe(0)
    expect(player.playing.value).toBe(false)
    expect(player.total.value).toBe(3)
    vi.advanceTimersByTime(interval('normal') * 3)
    expect(player.index.value).toBe(0)
  })

  it('pauses when the tab is hidden, and does not start again by itself', () => {
    const { player } = playerWith(5)
    player.play()
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)

    document.dispatchEvent(new Event('visibilitychange'))
    expect(player.playing.value).toBe(false)

    hidden.mockReturnValue(false)
    document.dispatchEvent(new Event('visibilitychange'))
    vi.advanceTimersByTime(interval('normal') * 3)
    expect(player.playing.value).toBe(false)
    expect(player.index.value).toBe(0)
    hidden.mockRestore()
  })

  it('stops its timer and stops listening when it is thrown away', () => {
    const { player } = playerWith(5)
    player.play()

    scope.stop()
    vi.advanceTimersByTime(interval('normal') * 3)

    expect(player.index.value).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
  })
})
