// The longest increasing subsequence, from its lesson: longest[i] is the
// length of the longest run of picks, each larger than the one before, that
// ends with numbers[i]. It is 1 + the largest longest[j] over the earlier
// places j holding a smaller number (or 1 when there is none), and before[i]
// remembers that j. Following before[] back from the largest length names
// one longest run of picks.
import { lineFinder } from '../codeLines'
import { inWords, listText, plural, randomList } from '../dpOps'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers', kind: 'number-list', min: 0, max: 20, minItems: 1, maxItems: 8, hint: 'From 1 to 8 numbers, each from 0 to 20, such as 3, 1, 4, 1, 5, 9, 2, 6.' }

function trace({ numbers }) {
  const code = `function longestIncreasing(numbers) {
  const longest = []
  const before = []
  for (let i = 0; i < numbers.length; i++) {
    longest.push(1)
    before.push(-1)
    for (let j = 0; j < i; j++) {
      if (numbers[j] < numbers[i] && longest[j] + 1 > longest[i]) {
        longest[i] = longest[j] + 1
        before[i] = j
      }
    }
  }
  let end = 0
  for (let i = 1; i < numbers.length; i++) {
    if (longest[i] > longest[end]) {
      end = i
    }
  }
  const picks = []
  let i = end
  while (i !== -1) {
    picks.push(numbers[i])
    i = before[i]
  }
  return picks.reverse()
}

const picks = longestIncreasing(${listText(numbers)})
console.log('Length: ' + picks.length)
console.log('Picks: ' + picks.join(', '))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const n = numbers.length
  const longest = []
  const before = []
  const printed = []
  let compared = 0
  const rows = () => [0, 1].map((row) => Array.from({ length: n }, (unused, i) => (i < longest.length ? [longest, before][row][i] : null)))
  const step = (line, operation, note, variables, { active = null, reads = [], path = [], current = null, smaller = [], picked = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'longest: the longest run ending here; before: the place it came from', rows: rows(), rowNames: ['longest', 'before'], active, reads, path },
      array: { name: 'numbers', items: numbers, active: current === null ? [] : [current], compared: smaller, done: picked, pointers: current === null ? {} : { i: current } },
      printed: [...printed],
    })

  for (let i = 0; i < n; i += 1) {
    longest.push(1)
    before.push(-1)
    const smaller = []
    for (let j = 0; j < i; j += 1) {
      compared += 1
      if (numbers[j] < numbers[i]) {
        smaller.push(j)
        if (longest[j] + 1 > longest[i]) {
          longest[i] = longest[j] + 1
          before[i] = j
        }
      }
    }
    let note
    if (i === 0) note = `Place 0 holds ${numbers[0]}. Nothing comes before it, so the longest run ending here is just ${numbers[0]}: length 1, and before is -1, for none.`
    else if (smaller.length === 0) note = `Place ${i} holds ${numbers[i]}. No earlier number is smaller, so a run ending here can only be ${numbers[i]} alone: length 1, before -1.`
    else {
      const lengths = smaller.map((j) => `${numbers[j]} (${longest[j]})`)
      note = `Place ${i} holds ${numbers[i]}. The earlier numbers smaller than it, with their lengths, are ${inWords(lengths)}. The longest of them, first found at place ${before[i]}, has length ${longest[before[i]]}: extend it, ${longest[before[i]]} + 1 is ${longest[i]}, and before is ${before[i]}.`
    }
    step(at('for (let j = 0; j < i; j++)'), 'fill', note, { i, 'longest[i]': longest[i], 'before[i]': before[i] }, { active: [0, i], reads: smaller.map((j) => [0, j]), current: i, smaller })
  }

  let end = 0
  for (let i = 1; i < n; i += 1) if (longest[i] > longest[end]) end = i
  step(
    at('for (let i = 1; i < numbers.length; i++)'),
    'find end',
    `The largest length in the row is ${longest[end]}, first at place ${end}, which holds ${numbers[end]}. ${longest[end] === 1 ? 'No number has a smaller one before it, so a single number is as long as a run gets.' : 'A longest run ends there: follow before back from it.'}`,
    { end, 'longest[end]': longest[end] },
    { active: [0, end], path: [[0, end]], current: end },
  )

  const picks = []
  const places = []
  let i = end
  while (i !== -1) {
    picks.push(numbers[i])
    places.push(i)
    const next = before[i]
    step(
      at('picks.push(numbers[i])'),
      'pick',
      next === -1 ? `Pick ${numbers[i]}, at place ${i}. Its before is -1: the run starts here.` : `Pick ${numbers[i]}, at place ${i}. Its before is ${next}, so the number in the run before it is ${numbers[next]}, at place ${next}.`,
      { i, picks: [...picks] },
      { active: [0, i], reads: next === -1 ? [] : [[1, i]], path: places.map((place) => [0, place]), current: i, picked: [...places] },
    )
    i = next
  }
  picks.reverse()
  printed.push(`Length: ${picks.length}`, `Picks: ${picks.join(', ')}`)
  step(at("console.log('Picks: ' + picks.join(', '))"), 'print', picks.length === 1 ? `A single pick, ${picks[0]}. Print the length, 1, and the pick.` : `The picks were found from the end back, so turn them round: ${picks.join(', ')}, each larger than the one before. Print the length and the picks.`, { picks: [...picks] }, { path: places.map((place) => [0, place]), picked: [...places] })

  return recorder.finish(
    { answer: [picks.length, ...picks], text: `The longest increasing subsequence has ${plural(picks.length, 'number')}: ${inWords(picks.map(String))}.` },
    { counted: `${plural(n, 'place')} filled, with ${plural(compared, 'earlier number')} compared in all, then ${plural(picks.length, 'pick')} followed back.` },
  )
}

export default {
  id: 'lis',
  title: 'The longest increasing subsequence, one place at a time',
  views: ['dp', 'array', 'variables'],
  inputs: [NUMBERS],
  presets: [
    { label: 'The example', input: { numbers: [3, 1, 4, 1, 5, 9, 2, 6] } },
    { label: 'Already increasing', input: { numbers: [2, 4, 6, 8] } },
    { label: 'Decreasing', input: { numbers: [9, 7, 5, 3] } },
    { label: 'A single number', input: { numbers: [7] } },
    { label: 'Equal numbers', input: { numbers: [5, 5, 5] } },
  ],
  random: () => ({ numbers: randomList(2, 8, () => randomInteger(0, 20)) }),
  complexity: {
    time: 'Each place looks at every place before it, so the work grows with the square of the number of numbers: about n × n / 2 comparisons.',
    space: 'The two rows keep one length and one earlier place for every number: memory in step with how many numbers there are.',
  },
  trace,
}
