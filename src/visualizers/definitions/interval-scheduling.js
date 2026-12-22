// Keeping as many meetings as possible in one room, from the lesson on
// interval scheduling: put the meetings in order of when they end, then keep
// each one that starts at or after the moment the last kept one ends. A
// meeting from 1 to 3 and one from 3 to 5 do not overlap. Meetings that end
// together go in order of their start: otherwise a meeting of no length, such
// as 20-20, could be kept before 19-20 and shut it out. To back up "as many as
// possible" with a count, the run also tries every set of meetings.
import { count, listInWords } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const MEETINGS = {
  name: 'meetings',
  label: 'The meetings',
  kind: 'intervals',
  min: 0,
  max: 20,
  minItems: 1,
  maxItems: 6,
  hint: 'From 1 to 6 meetings, each its start and its end from 0 to 20 with a dash between, separated by commas: 1-3, 2-5. A meeting that ends at 3 and one that starts at 3 do not overlap.',
}

const stretch = ([start, end]) => `${start} to ${end}`
const listText = (meetings) => `[${meetings.map(([start, end]) => `[${start}, ${end}]`).join(', ')}]`

/** The size of the largest set of meetings with no two overlapping, found by trying every set. */
export function largestFreeSet(meetings) {
  const n = meetings.length
  let largest = 0
  let sets = 0
  for (let pattern = 0; pattern < 2 ** n; pattern += 1) {
    sets += 1
    const chosen = meetings.filter((unused, index) => Math.floor(pattern / 2 ** index) % 2 === 1)
    const clash = chosen.some((a, i) => chosen.some((b, j) => i < j && !(a[1] <= b[0] || b[1] <= a[0])))
    if (!clash) largest = Math.max(largest, chosen.length)
  }
  return { largest, sets }
}

function trace({ meetings }) {
  const call = `const kept = mostMeetings(${listText(meetings)})`
  const code = `function mostMeetings(meetings) {
  const sorted = meetings.slice().sort(byEnd)
  const kept = []
  let lastEnd = -Infinity
  for (const [start, end] of sorted) {
    if (start >= lastEnd) {
      kept.push([start, end])
      lastEnd = end
    }
  }
  return kept
}

function byEnd(a, b) {
  if (a[1] !== b[1]) {
    return a[1] - b[1]
  }
  return a[0] - b[0]
}

${call}
console.log('Meetings kept: ' + kept.length)
for (const [start, end] of kept) {
  console.log(start + ' to ' + end)
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const sorted = meetings.slice().sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0]))
  const tie = sorted.some((meeting, index) => index > 0 && sorted[index - 1][1] === meeting[1] && sorted[index - 1][0] !== meeting[0])
  const kept = []
  const chosen = []
  const rejected = []
  const printed = []
  let lastEnd = -Infinity
  const step = (line, operation, note, variables, { items = sorted, active = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      intervals: { name: items === sorted ? 'meetings, in order of their end' : 'meetings', items, chosen: items === sorted ? chosen : [], rejected: items === sorted ? rejected : [], active, result: kept, resultName: 'kept' },
      printed: [...printed],
    })

  step(at(call), 'call', `${count(meetings.length, 'meeting')} for one room. Keep as many as you can with no two overlapping.`, {}, { items: meetings })
  step(
    at('const sorted = meetings.slice()'),
    'sort',
    meetings.length === 1
      ? 'Copy the meetings and put them in order of their end. With one meeting there is nothing to reorder.'
      : `Copy the meetings and put them in order of their end, earliest first${tie ? ', and meetings that end together in order of their start' : ''}: ${listInWords(sorted.map(stretch))}.`,
    {},
  )
  step(at('let lastEnd = -Infinity'), 'start', 'Nothing is kept yet. lastEnd, the end of the last meeting kept, starts at -Infinity, so the first meeting is sure to fit.', { kept, lastEnd })

  for (const [index, [start, end]] of sorted.entries()) {
    if (start >= lastEnd) {
      const before = lastEnd
      kept.push([start, end])
      chosen.push(index)
      lastEnd = end
      step(
        at('lastEnd = end'),
        'keep',
        before === -Infinity
          ? `${stretch([start, end])} ends first of all: keep it. lastEnd becomes ${end}.`
          : `${stretch([start, end])} starts at ${start}, ${start === before ? 'just as' : 'after'} the last kept meeting ends at ${before}: no overlap. Keep it. lastEnd becomes ${end}.`,
        { kept, lastEnd, start, end },
        { active: [index] },
      )
    } else {
      rejected.push(index)
      step(at('if (start >= lastEnd)'), 'leave out', `${stretch([start, end])} starts at ${start}, before the last kept meeting ends at ${lastEnd}: they overlap. Leave it out.`, { kept, lastEnd, start, end }, { active: [index] })
    }
  }

  step(at('return kept'), 'return', `Every meeting has been looked at: ${count(kept.length, 'meeting')} kept, ${rejected.length} left out.`, { kept, lastEnd })
  printed.push(`Meetings kept: ${kept.length}`)
  step(at("console.log('Meetings kept: '"), 'print', `Print how many meetings are kept: ${kept.length}.`, { kept })
  for (const meeting of kept) printed.push(stretch(meeting))
  step(at("console.log(start + ' to ' + end)"), 'print', `Print each kept meeting, one to a line: ${listInWords(kept.map(stretch))}.`, { kept })

  const { largest, sets } = largestFreeSet(meetings)
  return recorder.finish(
    {
      answer: [kept.length, ...kept.map(([start, end]) => `${start}-${end}`)],
      text: `Kept ${count(kept.length, 'meeting')}: ${listInWords(kept.map(stretch))}. Trying every set of meetings, the largest with no overlap also has ${largest}.`,
    },
    { counted: `${count(meetings.length, 'meeting')} looked at once each after the sort, and ${count(kept.length, 'meeting')} kept. Checking all ${sets} sets of these meetings, none without an overlap holds more than ${largest}.` },
  )
}

export default {
  id: 'interval-scheduling',
  title: 'Interval scheduling: keep the meeting that ends first',
  views: ['intervals', 'variables'],
  inputs: [MEETINGS],
  presets: [
    { label: 'The example', input: { meetings: [[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]] } },
    { label: 'Back to back', input: { meetings: [[3, 5], [1, 3], [5, 7]] } },
    { label: 'All at the same time', input: { meetings: [[2, 8], [3, 7], [4, 6]] } },
    { label: 'One long meeting first', input: { meetings: [[0, 20], [1, 2], [3, 4], [5, 6]] } },
    { label: 'A single meeting', input: { meetings: [[5, 9]] } },
    { label: 'The same end', input: { meetings: [[1, 4], [2, 4], [3, 4], [4, 6]] } },
    { label: 'A meeting of no length', input: { meetings: [[20, 20], [19, 20], [15, 19]] } },
  ],
  random: () => ({
    meetings: Array.from({ length: randomInteger(1, 6) }, () => {
      const start = randomInteger(0, 18)
      return [start, Math.min(20, start + randomInteger(0, 8))]
    }),
  }),
  complexity: {
    time: 'Putting the meetings in order of their end costs the most; after that, one look at each meeting.',
    space: 'A sorted copy of the meetings and the list of meetings kept, both at most as long as the list given.',
  },
  trace,
}
