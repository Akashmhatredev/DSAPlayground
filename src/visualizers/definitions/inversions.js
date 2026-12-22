// Counting inversions by divide and conquer, from the lesson on divide and
// conquer: merge sort, with one line added. While two sorted halves are
// merged, a number taken from the right half jumps over every number still
// waiting in the left half, and each of those is bigger than it and comes
// before it: an inversion. Adding up the jumps counts them all, in about
// n log₂ n steps instead of looking at every pair.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { listInWords, listText, plural } from '../patternsOps'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'Numbers',
  kind: 'number-list',
  min: 0,
  max: 20,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 20, separated by commas.',
}

function trace({ numbers }) {
  const code = `function countInversions(left, right) {
  if (right - left < 2) {
    return 0
  }
  const middle = Math.floor((left + right) / 2)
  let count = countInversions(left, middle) + countInversions(middle, right)
  const merged = []
  let a = left
  let b = middle
  while (a < middle && b < right) {
    if (items[a] <= items[b]) {
      merged.push(items[a])
      a = a + 1
    } else {
      merged.push(items[b])
      count = count + (middle - a)
      b = b + 1
    }
  }
  while (a < middle) {
    merged.push(items[a])
    a = a + 1
  }
  while (b < right) {
    merged.push(items[b])
    b = b + 1
  }
  for (let k = 0; k < merged.length; k++) {
    items[left + k] = merged[k]
  }
  return count
}

const items = ${listText(numbers)}
console.log(countInversions(0, items.length))
console.log(items.join(' '))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const items = [...numbers]
  const printed = []
  let comparisons = 0
  const step = (line, operation, note, { variables = {}, left = 0, right = items.length, label = 'working on', pointers = {}, ...states } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      ...calls.snapshot(),
      // A pointer that has run past the end of the list is not drawn.
      array: { name: 'items', items, window: { from: left, to: right - 1, label }, pointers: Object.fromEntries(Object.entries(pointers).filter(([, index]) => index < items.length)), ...states },
      printed: [...printed],
    })

  step(at('const items = '), 'start', `${plural(items.length, 'number')}: ${items.join(', ')}. An inversion is a pair of numbers where the bigger one comes first. Count them while merge sort puts the list in order.`)

  const span = (left, right) => (right - left === 1 ? `position ${left}` : `positions ${left} to ${right - 1}`)

  function countInversions(left, right) {
    const id = calls.call('countInversions', { left, right })
    if (right - left < 2) {
      calls.returning(id, 0)
      step(at('return 0'), 'one number', `countInversions(${left}, ${right}) holds one number, ${items[left]}: no pair, so no inversion. It returns 0.`, { variables: { left, right }, left, right, active: [left] })
      calls.leave(id, 0)
      return 0
    }
    const middle = Math.floor((left + right) / 2)
    step(at('let count = countInversions('), 'split', `countInversions(${left}, ${right}): split ${span(left, right)} at ${middle}. Count the inversions inside each half first, then the ones between the halves.`, { variables: { left, middle, right }, left, right })
    const inLeft = countInversions(left, middle)
    const inRight = countInversions(middle, right)
    let count = inLeft + inRight
    const merged = []
    let a = left
    let b = middle
    let first = true
    const opening = () => {
      if (!first) return ''
      first = false
      return `Back in countInversions(${left}, ${right}): the halves are in order, with ${inLeft} + ${inRight} = ${inLeft + inRight} inside them. Merge them. `
    }
    while (a < middle && b < right) {
      comparisons += 1
      const pair = [a, b]
      if (items[a] <= items[b]) {
        merged.push(items[a])
        a = a + 1
        step(at('merged.push(items[a])'), 'take left', `${opening()}${items[pair[0]]} ≤ ${items[pair[1]]}: take ${items[pair[0]]} from the left half. It jumps over nothing.`, {
          variables: { count, merged, a, b },
          left,
          right,
          compared: pair,
          pointers: { a, b },
        })
      } else {
        const waiting = items.slice(a, middle)
        merged.push(items[b])
        count = count + (middle - a)
        b = b + 1
        step(
          at('count = count + (middle - a)'),
          'jump',
          `${opening()}${items[pair[1]]} < ${items[pair[0]]}: take ${items[pair[1]]} from the right half. ${
            waiting.length === 1
              ? `It jumps over ${waiting[0]}, the one number left in the left half, which is bigger and comes before it: 1 inversion.`
              : `It jumps over the ${waiting.length} numbers still in the left half, ${listInWords(waiting.map(String))}, all bigger and all before it: ${waiting.length} inversions.`
          } count is ${count}.`,
          { variables: { count, merged, a, b }, left, right, compared: pair, active: waiting.map((unused, k) => pair[0] + k), pointers: { a, b } },
        )
      }
    }
    const rest = a < middle ? items.slice(a, middle) : items.slice(b, right)
    const side = a < middle ? 'right' : 'left'
    while (a < middle) {
      merged.push(items[a])
      a = a + 1
    }
    while (b < right) {
      merged.push(items[b])
      b = b + 1
    }
    for (let k = 0; k < merged.length; k++) items[left + k] = merged[k]
    calls.returning(id, count)
    step(
      at('return count'),
      'merged',
      `The ${side} half is used up, so ${listInWords(rest.map(String))} ${rest.length === 1 ? 'follows' : 'follow'} with no more jumps. Copy ${merged.join(', ')} back into ${span(left, right)}. countInversions(${left}, ${right}) returns ${count}.`,
      { variables: { count, merged }, left, right, label: 'merged', changed: merged.map((unused, k) => left + k) },
    )
    calls.leave(id, count)
    return count
  }

  const count = countInversions(0, items.length)
  printed.push(String(count))
  printed.push(items.join(' '))
  step(at("console.log(items.join(' '))"), 'print', `Every call has finished. Print the count, ${count}, and the list, now in order: ${items.join(' ')}.`, { variables: { count }, done: items.map((unused, k) => k) })

  const pairs = (items.length * (items.length - 1)) / 2
  return recorder.finish(
    { answer: [count, items.join(' ')], text: count === 0 ? 'The list has 0 inversions: no bigger number comes before a smaller one.' : `The list has ${plural(count, 'inversion')}: ${count === 1 ? 'one pair has' : `${count} pairs have`} the bigger number first.` },
    { counted: `${plural(comparisons, 'comparison')} while merging, and ${plural(calls.made, 'call')} in all; looking at every pair would take ${plural(pairs, 'comparison')}.` },
  )
}

export default {
  id: 'inversions',
  title: 'Counting inversions while merge sort merges',
  views: ['calls', 'array', 'variables'],
  inputs: [NUMBERS],
  presets: [
    { label: 'The example', input: { numbers: [5, 2, 8, 1, 9, 3] } },
    { label: 'Backwards: every pair', input: { numbers: [8, 6, 4, 2] } },
    { label: 'In order already: none', input: { numbers: [1, 3, 5, 7, 9] } },
    { label: 'Equal numbers do not count', input: { numbers: [4, 4, 2, 4] } },
    { label: 'Eight numbers', input: { numbers: [7, 3, 12, 1, 9, 15, 2, 6] } },
    { label: 'One number', input: { numbers: [6] } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(1, 8) }, () => randomInteger(0, 20)) }),
  complexity: {
    time: 'Each level of halving merges all n numbers once, with at most one comparison per number taken, and there are about log₂ n levels: O(n log n), where checking every pair would be O(n²).',
    space: 'Each merge builds a list as long as the part it merges, and the waiting calls go about log₂ n deep: memory grows in step with n.',
  },
  trace,
}
