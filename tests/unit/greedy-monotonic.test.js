// Greedy algorithms and monotonic stacks and queues: each visualizer checked
// against brute force on many repeatable random inputs, and the pictures it
// draws checked against the rules the lessons teach (the stack's numbers never
// rise, the queue's always fall, kept meetings never overlap).
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { inputProblem } from '@/visualizers/inputs'
import ArrayView from '@/visualizers/views/ArrayView.vue'
import BarsView from '@/visualizers/views/BarsView.vue'
import IntervalView from '@/visualizers/views/IntervalView.vue'
import QueueView from '@/visualizers/views/QueueView.vue'
import StackView from '@/visualizers/views/StackView.vue'
import VariablesView from '@/visualizers/views/VariablesView.vue'
import {
  apart,
  fewestByEveryMix,
  largestApartSet,
  largestFirstByDivision,
  largestRectanglePlain,
  nextGreaterPlain,
  reachable,
  windowMaxPlain,
} from './cases/greedy-monotonic'
import { wellSpread } from './cases/helpers'

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definition = (id) => files[`/src/visualizers/definitions/${id}.js`]

/** `count` repeatable random lists of whole numbers. */
function randomLists(seed, { min, max, minItems, maxItems }, count = 300) {
  const pick = wellSpread(seed)
  return Array.from({ length: count }, () => Array.from({ length: pick(minItems, maxItems) }, () => pick(min, max)))
}

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0)

describe('greedy-coins: the largest coin that fits, each time', () => {
  const coins = definition('greedy-coins')
  const pick = wellSpread(1501)
  const inputs = randomLists(1502, { min: 1, max: 15, minItems: 1, maxItems: 5 }).map((list) => ({ coins: list, amount: pick(0, 30) }))

  it('takes coins that add up to the amount, less what is left', () => {
    for (const input of inputs) {
      const [many, left, ...taken] = coins.trace(input).result.answer
      expect(taken, JSON.stringify(input)).toHaveLength(many)
      expect(sum(taken) + left, JSON.stringify(input)).toBe(input.amount)
      for (const coin of taken) expect(input.coins).toContain(coin)
    }
  })

  it('takes the coins largest first, and stops only when every coin is bigger than what is left', () => {
    for (const input of inputs) {
      const [, left, ...taken] = coins.trace(input).result.answer
      expect([...taken].sort((a, b) => b - a)).toEqual(taken)
      for (const coin of input.coins) expect(coin, JSON.stringify(input)).toBeGreaterThan(left === 0 ? -1 : left)
      expect({ taken, left }).toEqual(largestFirstByDivision(input.coins, input.amount))
    }
  })

  it('says plainly when this way cannot pay the amount exactly', () => {
    const { result } = coins.trace({ coins: [5, 10], amount: 7 })
    expect(result.answer).toEqual([1, 2, 5])
    expect(result.text).toContain('cannot pay 7 exactly')
  })

  it('shows one step for every coin taken', () => {
    const { steps } = coins.trace({ coins: [1, 5, 10, 25], amount: 28 })
    expect(steps.filter((step) => step.operation === 'take')).toHaveLength(4)
  })
})

describe('interval-scheduling: keep the meeting that ends first', () => {
  const scheduling = definition('interval-scheduling')
  const pick = wellSpread(1511)
  const inputs = Array.from({ length: 300 }, () => ({
    meetings: Array.from({ length: pick(1, 6) }, () => {
      const start = pick(0, 20)
      return [start, Math.min(20, start + pick(0, 8))]
    }),
  }))

  it('keeps as many meetings as the largest set with no overlap, found by trying every set', () => {
    for (const input of inputs) {
      expect(inputProblem(scheduling.inputs, input)).toBeNull()
      expect(scheduling.trace(input).result.answer[0], JSON.stringify(input)).toBe(largestApartSet(input.meetings))
    }
  })

  it('keeps meetings that are in the list and never overlap one another', () => {
    for (const input of inputs) {
      const kept = scheduling
        .trace(input)
        .result.answer.slice(1)
        .map((text) => text.split('-').map(Number))
      for (const meeting of kept) expect(input.meetings).toContainEqual(meeting)
      kept.forEach((a, i) => kept.forEach((b, j) => i < j && expect(apart(a, b), JSON.stringify(input)).toBe(true)))
    }
  })

  it('draws the kept meetings as chosen and the rest as left out, once all are looked at', () => {
    for (const input of inputs.slice(0, 60)) {
      const { steps, result } = scheduling.trace(input)
      const last = steps.at(-1).intervals
      expect(last.items.filter((item) => item.state === 'chosen')).toHaveLength(result.answer[0])
      expect(last.items.filter((item) => item.state === 'rejected')).toHaveLength(input.meetings.length - result.answer[0])
      expect(last.result).toHaveLength(result.answer[0])
    }
  })

  it('treats a meeting that starts as another ends as no overlap', () => {
    expect(scheduling.trace({ meetings: [[3, 5], [1, 3], [5, 7]] }).result.answer).toEqual([3, '1-3', '3-5', '5-7'])
  })

  it('puts meetings that end together in order of their start, so a meeting of no length cannot shut another out', () => {
    expect(scheduling.trace({ meetings: [[15, 19], [13, 13], [6, 11], [20, 20], [19, 20]] }).result.answer).toEqual([5, '6-11', '13-13', '15-19', '19-20', '20-20'])
  })
})

describe('jump-game: the farthest place reachable so far', () => {
  const jumpGame = definition('jump-game')
  const inputs = randomLists(1521, { min: 0, max: 4, minItems: 1, maxItems: 8 }).map((jumps) => ({ jumps }))

  it('agrees with a search of every reachable position', () => {
    for (const input of inputs) expect(jumpGame.trace(input).result.answer, JSON.stringify(input)).toBe(reachable(input.jumps).has(input.jumps.length - 1))
  })

  it('stops at the first position nothing can reach, and never looks past it', () => {
    for (const input of inputs) {
      const reach = reachable(input.jumps)
      const firstOut = input.jumps.findIndex((unused, index) => !reach.has(index))
      const looked = jumpGame
        .trace(input)
        .steps.filter((step) => step.operation === 'check')
        .map((step) => step.array.pointers.find((pointer) => pointer.name === 'i').index)
      expect(looked.at(-1), JSON.stringify(input)).toBe(firstOut === -1 ? input.jumps.length - 1 : firstOut)
    }
  })

  it('draws the reach as a window from position 0 to farthest', () => {
    const steps = jumpGame.trace({ jumps: [2, 3, 1, 1, 4] }).steps
    expect(steps.map((step) => step.array.window.to)).toContain(4)
    for (const step of steps) expect(step.array.window.from).toBe(0)
  })
})

describe('greedy-vs-best: largest first, checked against the fewest coins', () => {
  const versus = definition('greedy-vs-best')
  const pick = wellSpread(1531)
  const inputs = randomLists(1532, { min: 1, max: 12, minItems: 1, maxItems: 4 }).map((list) => ({ coins: list, amount: pick(1, 20) }))

  it('finds the fewest coins that trying every mix finds', () => {
    for (const input of inputs) expect(versus.trace(input).result.answer[1], JSON.stringify(input)).toBe(fewestByEveryMix(input.coins, input.amount))
  })

  it('runs largest first honestly, and says whether it found the fewest', () => {
    for (const input of inputs) {
      const { answer, correct } = versus.trace(input).result
      const { taken, left } = largestFirstByDivision(input.coins, input.amount)
      const fewest = fewestByEveryMix(input.coins, input.amount)
      expect(answer[0], JSON.stringify(input)).toBe(left > 0 ? 'stuck' : taken.length)
      expect(correct, JSON.stringify(input)).toBe(answer[0] === fewest || (answer[0] === 'stuck' && fewest === 'none'))
      if (typeof answer[0] === 'number') expect(answer[0]).toBeGreaterThanOrEqual(fewest)
    }
  })

  it('shows the worked example going wrong: 4 + 1 + 1 against 3 + 3', () => {
    const { result } = versus.trace({ coins: [1, 3, 4], amount: 6 })
    expect(result).toMatchObject({ answer: [3, 2], correct: false })
    expect(result.text).toContain('counterexample')
  })

  it('takes each amount out of the queue at most once', () => {
    for (const input of inputs.slice(0, 80)) {
      const taken = versus
        .trace(input)
        .steps.filter((step) => step.queue?.removed)
        .map((step) => step.queue.removed.value[0])
      expect(new Set(taken).size, JSON.stringify(input)).toBe(taken.length)
    }
  })
})

describe('next-greater: a stack of positions still waiting', () => {
  const nextGreater = definition('next-greater')
  const inputs = randomLists(1541, { min: 0, max: 20, minItems: 1, maxItems: 8 }).flatMap((numbers, round) => [{ numbers, ask: round % 2 ? 'days' : 'value' }])

  it('agrees with the plain double loop, for both questions', () => {
    for (const input of inputs) expect(nextGreater.trace(input).result.answer, JSON.stringify(input)).toEqual(nextGreaterPlain(input.numbers, input.ask))
  })

  it('keeps the numbers on the stack from rising, bottom to top, in every step', () => {
    for (const input of inputs) {
      for (const step of nextGreater.trace(input).steps) {
        const values = step.stack.cells.map((cell) => input.numbers[cell.value])
        values.forEach((value, index) => index > 0 && expect(value, JSON.stringify(input)).toBeLessThanOrEqual(values[index - 1]))
      }
    }
  })

  it('pushes every position once and pops it at most once', () => {
    for (const input of inputs.slice(0, 80)) {
      const steps = nextGreater.trace(input).steps
      expect(steps.filter((step) => step.operation === 'push')).toHaveLength(input.numbers.length)
      const popped = steps.filter((step) => step.operation === 'pop').map((step) => step.stack.removed.value)
      expect(new Set(popped).size).toBe(popped.length)
    }
  })
})

describe('histogram: the largest rectangle, with a stack', () => {
  const histogram = definition('histogram')
  const inputs = randomLists(1551, { min: 0, max: 9, minItems: 1, maxItems: 8 }).map((heights) => ({ heights }))

  it('agrees with trying every stretch of bars', () => {
    for (const input of inputs) expect(histogram.trace(input).result.answer, JSON.stringify(input)).toBe(largestRectanglePlain(input.heights))
  })

  it('measures only rectangles that fit under the bars, and the best of them is the answer', () => {
    for (const input of inputs) {
      const { steps, result } = histogram.trace(input)
      let best = 0
      for (const step of steps.filter((candidate) => candidate.operation === 'pop')) {
        const [from, to] = step.bars.range
        const height = input.heights[step.stack.removed.value]
        expect(Math.min(...input.heights.slice(from, to + 1)), JSON.stringify(input)).toBeGreaterThanOrEqual(height)
        best = Math.max(best, height * (to - from + 1))
      }
      expect(best, JSON.stringify(input)).toBe(result.answer)
    }
  })

  it('keeps the heights on the stack from falling, bottom to top, in every step', () => {
    for (const input of inputs) {
      for (const step of histogram.trace(input).steps) {
        const values = step.stack.cells.filter((cell) => cell.value < input.heights.length).map((cell) => input.heights[cell.value])
        values.forEach((value, index) => index > 0 && expect(value, JSON.stringify(input)).toBeGreaterThanOrEqual(values[index - 1]))
      }
    }
  })
})

describe('window-max: a queue of positions, largest at the front', () => {
  const windowMax = definition('window-max')
  const pick = wellSpread(1561)
  const inputs = randomLists(1562, { min: 0, max: 20, minItems: 1, maxItems: 8 }).map((numbers) => ({ numbers, k: pick(1, 4) }))

  it('agrees with looking at every number of every window', () => {
    for (const input of inputs) expect(windowMax.trace(input).result.answer, JSON.stringify(input)).toEqual(windowMaxPlain(input.numbers, input.k))
  })

  it('keeps the numbers in the queue falling from the front to the back, in every step', () => {
    for (const input of inputs) {
      for (const step of windowMax.trace(input).steps) {
        const values = step.queue.slots.map((slot) => input.numbers[slot.value])
        values.forEach((value, index) => index > 0 && expect(value, JSON.stringify(input)).toBeLessThan(values[index - 1]))
      }
    }
  })

  it('takes each answer from the front of the queue, inside the window drawn on the array', () => {
    for (const input of inputs) {
      for (const step of windowMax.trace(input).steps.filter((candidate) => candidate.operation === 'largest')) {
        const front = step.queue.slots[0].value
        const { from, to } = step.array.window
        expect(to - from + 1).toBe(input.k)
        expect(front).toBeGreaterThanOrEqual(from)
        expect(front).toBeLessThanOrEqual(to)
        expect(input.numbers[front]).toBe(Math.max(...input.numbers.slice(from, to + 1)))
      }
    }
  })

  it('gives no window at all when k is more than the numbers', () => {
    const { result } = windowMax.trace({ numbers: [4, 2], k: 3 })
    expect(result.answer).toEqual([])
    expect(result.text).toBe('There is no window: k is 3, but there are only 2 numbers.')
  })
})

describe('the pictures of every preset', () => {
  // Each view a visualizer asks for, with the props it is given from a step.
  const VIEWS = {
    array: (step) => step.array && mount(ArrayView, { props: { array: step.array } }),
    bars: (step) => step.bars && mount(BarsView, { props: { bars: step.bars, counts: step.counts } }),
    intervals: (step) => step.intervals && mount(IntervalView, { props: { intervals: step.intervals } }),
    queue: (step) => step.queue && mount(QueueView, { props: { queue: step.queue } }),
    stack: (step) => step.stack && mount(StackView, { props: { stack: step.stack } }),
    variables: (step) => mount(VariablesView, { props: { scopes: step.scopes } }),
  }

  it.each(['greedy-coins', 'interval-scheduling', 'jump-game', 'greedy-vs-best', 'next-greater', 'histogram', 'window-max'])('draws every step of "%s" in each of its views, and puts it into words', (id) => {
    const visualizer = definition(id)
    for (const preset of visualizer.presets) {
      for (const step of visualizer.trace(preset.input).steps) {
        let drawn = 0
        for (const view of visualizer.views) {
          const wrapper = VIEWS[view](step)
          if (!wrapper) continue
          drawn += 1
          const words = wrapper.find('[role="img"]').attributes('aria-label')
          expect(words, `${id} ${preset.label} ${view}`).toMatch(/\w/)
          // The sweep line belongs to a later lesson: none of these pictures may mention it.
          expect(words).not.toMatch(/sweep/i)
          wrapper.unmount()
        }
        // The variables are always drawn; at least one picture of the structure is too.
        expect(drawn, `${id} ${preset.label}`).toBeGreaterThan(1)
      }
    }
  })
})
