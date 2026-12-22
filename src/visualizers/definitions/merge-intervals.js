// Merging stretches that overlap, from the lesson on interval merging: put a
// copy of the stretches in order of their starts, then go through them once.
// A stretch that starts no later than the last merged one ends (touching
// counts) makes that one longer if it reaches further; a stretch that starts
// after it begins a new merged stretch.
import { lineFinder } from '../codeLines'
import { listInWords, plural, randomStretches, stretchName, stretchesField, stretchesText } from '../patternsOps'
import { createRecorder } from '../trace'

const STRETCHES = stretchesField({
  name: 'stretches',
  label: 'The stretches',
  hint: 'From 1 to 6 stretches, each a start and an end from 0 to 20 with a dash between, separated by commas: 1-3, 2-6. Stretches that touch, such as 1-3 and 3-5, merge.',
})

function trace({ stretches }) {
  const code = `function mergeStretches(stretches) {
  const sorted = stretches.slice()
  sorted.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (merged.length > 0 && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }
  return merged
}

const stretches = ${stretchesText(stretches)}
for (const [start, end] of mergeStretches(stretches)) {
  console.log(start + '-' + end)
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const merged = []
  let lane = { name: 'stretches, as typed', items: stretches }
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({ line, operation, note, variables, intervals: { ...lane, result: merged, resultName: 'merged', ...extra }, printed: [...printed] })

  step(at('const stretches = '), 'start', `${plural(stretches.length, 'stretch', 'stretches')} on a line: ${listInWords(stretches.map(stretchName))}. Stretches that overlap or touch are to become one.`, {})

  const sorted = stretches.slice()
  sorted.sort((a, b) => a[0] - b[0])
  lane = { name: 'sorted by start', items: sorted }
  const moved = sorted.some((stretch, index) => stretch !== stretches[index])
  step(
    at('sorted.sort('),
    'sort',
    sorted.length === 1
      ? `Sort a copy by start. With one stretch there is nothing to move: ${stretchName(sorted[0])}.`
      : `Sort a copy by start${moved ? '' : ', which leaves it as it was'}: ${listInWords(sorted.map(stretchName))}. Now each stretch only needs checking against the last merged one.`,
    { merged: [] },
  )

  let extended = 0
  sorted.forEach(([start, end], index) => {
    const states = { active: [index], done: Array.from({ length: index }, (unused, k) => k) }
    const last = merged.at(-1)
    if (last && start <= last[1]) {
      const before = [...last]
      last[1] = Math.max(last[1], end)
      extended += 1
      const how =
        start === before[1]
          ? `starts at ${start}, just as ${stretchName(before)} ends: they touch`
          : `starts at ${start}, before ${stretchName(before)} ends at ${before[1]}: they overlap`
      const result =
        end > before[1] ? `Math.max(${before[1]}, ${end}) is ${end}, so the merged stretch grows to ${stretchName(last)}.` : `It ends at ${end}, inside ${stretchName(before)}, so the merged stretch stays ${stretchName(last)}.`
      step(at('last[1] = Math.max(last[1], end)'), 'extend', `${stretchName([start, end])} ${how}. ${result}`, { start, end, merged }, states)
    } else {
      merged.push([start, end])
      const why = last ? `starts at ${start}, after ${stretchName(last)} ends at ${last[1]}. There is a gap, so it begins a new merged stretch.` : 'is the first in order: it begins the merged list.'
      step(at('merged.push([start, end])'), 'new stretch', `${stretchName([start, end])} ${why}`, { start, end, merged }, states)
    }
  })

  for (const stretch of merged) printed.push(stretchName(stretch))
  step(
    at("console.log(start + '-' + end)"),
    'print',
    `Every stretch has been looked at once. Print the ${merged.length === 1 ? 'merged stretch' : `${merged.length} merged stretches`}: ${listInWords(printed)}.`,
    { merged },
    { done: sorted.map((unused, k) => k) },
  )

  const text =
    merged.length === 1
      ? `The ${plural(stretches.length, 'stretch', 'stretches')} merge into one: ${printed[0]}.`
      : `The ${plural(stretches.length, 'stretch', 'stretches')} merge into ${merged.length}: ${listInWords(printed)}.`
  return recorder.finish(
    { answer: [...printed], text },
    { counted: `One pass over ${plural(sorted.length, 'sorted stretch', 'sorted stretches')}: ${plural(extended, 'stretch', 'stretches')} joined the merged stretch before ${extended === 1 ? 'it' : 'them'}, ${plural(merged.length, 'stretch', 'stretches')} began a new one.` },
  )
}

const s = (...pairs) => pairs

export default {
  id: 'merge-intervals',
  title: 'Merging stretches that overlap',
  views: ['intervals', 'variables'],
  inputs: [STRETCHES],
  presets: [
    { label: 'The example', input: { stretches: s([1, 3], [2, 6], [8, 10], [15, 18]) } },
    { label: 'Stretches that touch', input: { stretches: s([1, 3], [3, 5], [6, 7]) } },
    { label: 'Typed out of order', input: { stretches: s([8, 10], [1, 4], [9, 12], [2, 3]) } },
    { label: 'One inside another', input: { stretches: s([1, 10], [2, 3], [4, 8]) } },
    { label: 'Gaps everywhere', input: { stretches: s([0, 1], [3, 4], [6, 7]) } },
    { label: 'A single stretch', input: { stretches: s([5, 9]) } },
  ],
  random: () => ({ stretches: randomStretches(6, 20) }),
  complexity: {
    time: 'Sorting the stretches by start costs about n log₂ n comparisons, and the pass that merges them looks at each stretch once: the sort is the bigger cost.',
    space: 'The sorted copy and the merged list each hold at most one entry per stretch: memory grows in step with the number of stretches.',
  },
  trace,
}
