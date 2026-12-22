// The largest rectangle in a histogram, from its lesson: walk along the bars
// keeping a stack of positions whose heights go up from the bottom to the top.
// A lower bar pops every taller one; the popped bar's rectangle is as tall as
// it is and stretches from just after the new top of the stack to just before
// the lower bar. One more pass with height 0, past the end, pops the rest.
import { count } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const HEIGHTS = { name: 'heights', label: 'The heights of the bars', kind: 'number-list', min: 0, max: 9, minItems: 1, maxItems: 8, hint: 'From 1 to 8 whole numbers from 0 to 9, separated by commas: the heights of bars 1 wide, side by side.' }

const span = (from, to) => (from === to ? `at position ${from}` : `across positions ${from} to ${to}`)

function trace({ heights }) {
  const call = `console.log(largestRectangle([${heights.join(', ')}]))`
  const code = `function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      const width = i - left - 1
      best = Math.max(best, heights[top] * width)
    }
    stack.push(i)
  }
  return best
}

${call}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const n = heights.length
  const stack = []
  const printed = []
  let best = 0
  let bestRectangle = null
  let pops = 0
  let comparisons = 0
  const step = (line, operation, note, variables, { i = null, top = null, range = null, removed = null, pushed = false } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { best, ...variables },
      bars: { name: 'heights', items: heights, compared: top === null ? [] : [top], range, pointers: i === null ? {} : { i }, largest: 9 },
      stack: { name: 'stack', items: stack, changed: pushed ? [stack.length - 1] : [], removed: removed === null ? null : { value: removed, name: 'popped' } },
      printed: [...printed],
    })

  step(at(call), 'call', `${count(n, 'bar')}, each 1 wide. Find the largest rectangle that fits under them.`, {})
  step(at('let best = 0'), 'start', 'No rectangle yet: best is 0, and the stack of positions is empty.', {})
  for (let i = 0; i <= n; i++) {
    const h = i < n ? heights[i] : 0
    step(
      at(i < n ? 'h = heights[i]' : 'let h = 0'),
      'look',
      i < n ? `Bar ${i} has height ${h}.` : 'Past the last bar, h is 0: every bar on the stack taller than 0 will now be popped.',
      { i, h },
      { i },
    )
    while (stack.length > 0) {
      comparisons += 1
      const top = stack[stack.length - 1]
      if (!(h < heights[top])) break
      stack.pop()
      pops += 1
      const left = stack.length > 0 ? stack[stack.length - 1] : -1
      const width = i - left - 1
      const area = heights[top] * width
      const before = best
      best = Math.max(best, area)
      if (best > before) bestRectangle = { height: heights[top], from: left + 1, to: i - 1 }
      const lower = i < n ? `${h} at position ${i} is lower than ${heights[top]}` : `0 is lower than ${heights[top]}`
      const reach =
        left === -1
          ? 'it reaches back to the start, since the stack is now empty'
          : `it starts just after position ${left}, now on top, which is ${heights[left] < heights[top] ? 'lower' : 'just as tall (its own rectangle, measured later, reaches further)'}`
      step(
        at('best = Math.max(best, heights[top] * width)'),
        'pop',
        `${lower}: pop position ${top}. Its rectangle is ${heights[top]} tall; ${reach}, and stops before position ${i}. Width ${i} - ${left < 0 ? `(${left})` : left} - 1 = ${width}, area ${heights[top]} × ${width} = ${area}. ${best > before ? `Best becomes ${best}.` : `Best stays ${best}.`}`,
        { i, h, top, left, width },
        { i, top, range: [left + 1, i - 1], removed: top },
      )
    }
    stack.push(i)
    const top = stack.length > 1 ? stack[stack.length - 2] : null
    const why = top === null ? 'The stack is empty.' : `${h} is not lower than ${heights[top]} at position ${top}, on top, so stop popping.`
    step(
      at('stack.push(i)'),
      'push',
      i < n ? `${why} Push position ${i}: its rectangle cannot end until a lower bar comes.` : `Push position ${i}, the one past the end. That was the last turn of the loop.`,
      { i, h },
      { i, pushed: true },
    )
  }
  step(at('return best'), 'return', `Every bar taller than 0 has been popped and measured. The largest area is ${best}: give it back.`, {})
  printed.push(String(best))
  step(at(call), 'print', `Print the largest area, ${best}.`, {})

  const text =
    best === 0
      ? 'The largest rectangle has area 0: every bar has height 0.'
      : `The largest rectangle has area ${best}: ${bestRectangle.height} tall ${span(bestRectangle.from, bestRectangle.to)}.`
  return recorder.finish(
    { answer: best, text },
    { counted: `${count(n + 1, 'position')} pushed, counting the one past the end, ${count(pops, 'bar')} popped and measured, and ${count(comparisons, 'comparison')} with the top of the stack.` },
  )
}

export default {
  id: 'histogram',
  title: 'The largest rectangle in a histogram, with a stack',
  views: ['bars', 'stack', 'variables'],
  inputs: [HEIGHTS],
  presets: [
    { label: 'The example', input: { heights: [2, 1, 5, 6, 2, 3] } },
    { label: 'Rising bars', input: { heights: [1, 2, 3, 4, 5] } },
    { label: 'Falling bars', input: { heights: [5, 4, 3, 2, 1] } },
    { label: 'All the same height', input: { heights: [3, 3, 3, 3] } },
    { label: 'A gap of 0', input: { heights: [4, 0, 4] } },
    { label: 'One bar', input: { heights: [7] } },
  ],
  random: () => ({ heights: Array.from({ length: randomInteger(1, 8) }, () => randomInteger(0, 9)) }),
  complexity: {
    time: 'Each position is pushed once and popped at most once, so the work grows in step with the number of bars, not with the number of rectangles.',
    space: 'The stack can hold every position at once, when the bars only rise.',
  },
  trace,
}
