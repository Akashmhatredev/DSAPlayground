// The largest sum of k numbers in a row, from the lesson on fixed-size
// sliding windows: slide a window of k along, adding the number that comes in
// and taking away the one that leaves, or brute force, adding up every window
// from scratch. The other way is counted too, on the same numbers.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers', kind: 'number-list', min: -20, max: 50, minItems: 0, maxItems: 8, hint: 'From 0 to 8 whole numbers from -20 to 50, separated by commas.' }
const SIZE = { name: 'k', label: 'Numbers in the window, k', kind: 'number', min: 1, max: 8, hint: 'A whole number from 1 to 8. A k longer than the list has no window at all.' }
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'slide', label: 'Slide the window' },
    { value: 'every', label: 'Brute force: add up every window' },
  ],
  hint: 'Both find the same largest sum; count the additions each one makes.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

export function slideWay(numbers, k) {
  if (k > numbers.length) return { answer: 'too short', work: 0 }
  let sum = 0
  let work = 0
  for (let i = 0; i < k; i++) {
    sum += numbers[i]
    work += 1
  }
  let best = sum
  for (let end = k; end < numbers.length; end++) {
    sum = sum + numbers[end] - numbers[end - k]
    work += 2
    best = Math.max(best, sum)
  }
  return { answer: best, work }
}

export function everyWay(numbers, k) {
  if (k > numbers.length) return { answer: 'too short', work: 0 }
  let best = -Infinity
  let work = 0
  for (let start = 0; start + k <= numbers.length; start++) {
    let sum = 0
    for (let i = start; i < start + k; i++) {
      sum += numbers[i]
      work += 1
    }
    best = Math.max(best, sum)
  }
  return { answer: best, work }
}

function trace({ numbers, k, method }) {
  const call = `console.log(largestWindow([${formatField(NUMBERS, numbers)}], ${k}))`
  const code =
    method === 'slide'
      ? `function largestWindow(numbers, k) {
  if (k > numbers.length) {
    return 'too short'
  }
  let sum = 0
  for (let i = 0; i < k; i++) {
    sum = sum + numbers[i]
  }
  let best = sum
  for (let end = k; end < numbers.length; end++) {
    sum = sum + numbers[end] - numbers[end - k]
    best = Math.max(best, sum)
  }
  return best
}

${call}
`
      : `function largestWindow(numbers, k) {
  if (k > numbers.length) {
    return 'too short'
  }
  let best = -Infinity
  for (let start = 0; start + k <= numbers.length; start++) {
    let sum = 0
    for (let i = start; i < start + k; i++) {
      sum = sum + numbers[i]
    }
    best = Math.max(best, sum)
  }
  return best
}

${call}
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  let work = 0
  const step = (line, operation, note, variables, array = {}) => recorder.step({ line, operation, note, variables, array: { name: 'numbers', items: numbers, ...array } })
  step(at(call), 'call', `Find the largest sum of ${k} numbers in a row.`, {})
  step(at('if (k > numbers.length)'), 'check', k > numbers.length ? `k is ${k}, but there are only ${plural(numbers.length, 'number')}: there is no window of ${k} at all.` : `There are ${plural(numbers.length, 'number')}, enough for a window of ${k}.`, { k })

  let answer
  if (k > numbers.length) {
    answer = 'too short'
    step(at("return 'too short'"), 'return', "Give back 'too short'.", { k })
  } else if (method === 'slide') {
    let sum = 0
    for (let i = 0; i < k; i++) {
      sum += numbers[i]
      work += 1
      step(at('sum = sum + numbers[i]'), 'add', `Build the first window: add ${numbers[i]}, so sum is ${sum}.`, { k, i, sum }, { active: [i], window: [0, i] })
    }
    let best = sum
    step(at('let best = sum'), 'best', `The first window, positions 0 to ${k - 1}, adds up to ${sum}. It is the best so far.`, { k, sum, best }, { window: [0, k - 1] })
    for (let end = k; end < numbers.length; end++) {
      const before = sum
      sum = sum + numbers[end] - numbers[end - k]
      work += 2
      step(at('sum = sum + numbers[end] - numbers[end - k]'), 'slide', `Slide one place: ${numbers[end]} comes in and ${numbers[end - k]} leaves. ${before} + ${numbers[end]} - ${numbers[end - k]} = ${sum}. Two sums, not ${k}.`, { k, end, sum, best }, { changed: [end], discarded: [end - k], window: [end - k + 1, end], pointers: { end } })
      const better = sum > best
      best = Math.max(best, sum)
      step(at('best = Math.max(best, sum)'), 'best', better ? `${sum} beats the best so far: best is ${best}.` : `${sum} does not beat ${best}.`, { k, end, sum, best }, { window: [end - k + 1, end], pointers: { end } })
    }
    answer = best
    step(at('return best'), 'return', `Every window has been seen. Give back ${best}.`, { k, best })
  } else {
    let best = -Infinity
    for (let start = 0; start + k <= numbers.length; start++) {
      let sum = 0
      for (let i = start; i < start + k; i++) {
        sum += numbers[i]
        work += 1
        step(at('sum = sum + numbers[i]'), 'add', `Window from ${start}: add ${numbers[i]}, so sum is ${sum}. ${plural(work, 'addition')} so far.`, { k, start, i, sum }, { active: [i], window: [start, i], pointers: { start } })
      }
      const better = sum > best
      best = Math.max(best, sum)
      step(at('best = Math.max(best, sum)'), 'best', better ? `This window adds up to ${sum}: the best so far.` : `This window adds up to ${sum}, not more than ${best}.`, { k, start, sum, best }, { window: [start, start + k - 1], pointers: { start } })
    }
    answer = best
    step(at('return best'), 'return', `Every window has been added up. Give back ${best}.`, { k, best })
  }
  const printed = [String(answer)]
  recorder.step({ line: at(call), operation: 'print', note: `Print the answer, ${answer}.`, array: { name: 'numbers', items: numbers }, printed })

  const other = method === 'slide' ? everyWay(numbers, k) : slideWay(numbers, k)
  const theirs = method === 'slide' ? `${plural(other.work, 'addition')} for brute force` : `${plural(other.work, 'sum')} for the sliding window, counting each addition and subtraction`
  const mine = method === 'slide' ? `${plural(work, 'sum')}, counting each addition and subtraction` : plural(work, 'addition')
  return recorder.finish(
    { answer, text: `${answer === 'too short' ? `The answer is too short: there is no window of ${k}` : `The largest sum of ${k} in a row is ${answer}`}. This way: ${mine}. On the same numbers: ${theirs}.` },
    { counted: `This way: ${mine}. The other way: ${theirs}.` },
  )
}

export default {
  id: 'window-sum',
  title: 'The largest sum of k in a row: a sliding window',
  views: ['array', 'variables'],
  inputs: [NUMBERS, SIZE, METHOD],
  presets: [
    { label: 'The example', input: { numbers: [4, 2, 7, 1, 8, 3, 5], k: 3, method: 'slide' } },
    { label: 'The example, brute force', input: { numbers: [4, 2, 7, 1, 8, 3, 5], k: 3, method: 'every' } },
    { label: 'k longer than the list', input: { numbers: [4, 2], k: 3, method: 'slide' } },
    { label: 'A window of one', input: { numbers: [3, -1, 9, 4], k: 1, method: 'slide' } },
    { label: 'Negative numbers', input: { numbers: [-5, -2, -8, -1], k: 2, method: 'slide' } },
    { label: 'The whole list', input: { numbers: [1, 2, 3, 4, 5, 6], k: 6, method: 'every' } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(3, 8) }, () => randomInteger(-5, 20)), k: randomInteger(1, 4), method: Math.random() < 0.6 ? 'slide' : 'every' }),
  complexity: {
    time: 'Sliding: k additions for the first window, then two sums for each step along, so the work grows in step with n. Brute force adds k numbers for each of the n − k + 1 windows.',
    space: 'A running sum and the best so far, whatever the length.',
  },
  trace,
}
