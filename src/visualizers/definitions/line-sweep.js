// How many rooms a set of meetings needs, from the lesson on the sweep line:
// turn each meeting into two points, its start (a room taken) and its end
// (a room freed), sort the points by time, and sweep across them from left to
// right, keeping count of the rooms in use. At the same time an end comes
// before a start, so a meeting that ends at 3 frees its room for one that
// starts at 3.
import { lineFinder } from '../codeLines'
import { listInWords, plural, randomStretches, stretchName, stretchesField, stretchesText } from '../patternsOps'
import { createRecorder } from '../trace'

const MEETINGS = stretchesField({
  name: 'meetings',
  label: 'The meetings',
  hint: 'From 1 to 6 meetings, each a start and an end from 0 to 20 with a dash between, separated by commas: 1-4, 2-5. A meeting that ends at 3 frees its room for one that starts at 3.',
})

const signed = (change) => (change > 0 ? '+1' : '−1')

function trace({ meetings }) {
  const code = `function roomsNeeded(meetings) {
  const points = []
  for (const [start, end] of meetings) {
    if (start < end) {
      points.push([start, 1])
      points.push([end, -1])
    }
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  let rooms = 0
  let most = 0
  for (const [time, change] of points) {
    rooms = rooms + change
    most = Math.max(most, rooms)
  }
  return most
}

const meetings = ${stretchesText(meetings)}
console.log(roomsNeeded(meetings))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const inUse = new Set()
  const ended = new Set()
  const empty = meetings.map((meeting, index) => index).filter((index) => meetings[index][0] === meetings[index][1])
  const step = (line, operation, note, variables, { cursor = null, active = [...inUse] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      intervals: { name: 'meetings', items: meetings, active, done: [...ended], rejected: empty, cursor },
      printed: [...printed],
    })

  step(at('const meetings = '), 'start', `${plural(meetings.length, 'meeting')}: ${listInWords(meetings.map(stretchName))}. How many rooms are needed, so that no two meetings share one at the same time?`, {})

  // Each point remembers its meeting, for the picture; the code's points are only [time, change].
  const points = []
  meetings.forEach(([start, end], index) => {
    if (start < end) points.push({ time: start, change: 1, index }, { time: end, change: -1, index })
  })
  const skipped = empty.map((index) => stretchName(meetings[index]))
  const skippedNote = skipped.length ? ` ${listInWords(skipped)} ${skipped.length === 1 ? 'ends as soon as it starts, so it never needs' : 'end as soon as they start, so they never need'} a room and ${skipped.length === 1 ? 'gives' : 'give'} no points.` : ''
  step(
    at('points.push([end, -1])'),
    'make points',
    points.length
      ? `Each meeting${skipped.length ? ' that lasts some time' : ''} gives two points: its start, +1 (a room taken), and its end, −1 (a room freed). That makes ${plural(points.length, 'point')}.${skippedNote}`
      : `No points at all.${skippedNote}`,
    { points: points.map(({ time, change }) => [time, change]) },
  )

  points.sort((a, b) => a.time - b.time || a.change - b.change)
  const pointsText = points.map(({ time, change }) => `${time} ${signed(change)}`)
  const ties = points.some((point, k) => k > 0 && point.time === points[k - 1].time && point.change !== points[k - 1].change)
  step(
    at('points.sort('),
    'sort',
    points.length
      ? `Sort the points by time${ties ? '; at the same time a −1 comes before a +1, so a room is freed before it is needed again' : ''}: ${pointsText.join(', ')}.`
      : 'There are no points to sort.',
    { points: points.map(({ time, change }) => [time, change]) },
  )

  let rooms = 0
  let most = 0
  let first = null
  for (const { time, change, index } of points) {
    rooms = rooms + change
    const before = most
    most = Math.max(most, rooms)
    if (most > before) first = time
    const meeting = stretchName(meetings[index])
    let note
    if (change > 0) {
      inUse.add(index)
      note = `Time ${time}: ${meeting} starts and takes a room. Rooms in use: ${rooms}.${most > before ? ` That is the most so far.` : ` The most so far is still ${most}.`}`
    } else {
      inUse.delete(index)
      ended.add(index)
      note = `Time ${time}: ${meeting} ends and frees its room. Rooms in use: ${rooms}. The most stays ${most}.`
    }
    step(at(change > 0 && most > before ? 'most = Math.max(most, rooms)' : 'rooms = rooms + change'), change > 0 ? 'start' : 'end', note, { time, change, rooms, most }, { cursor: time })
  }

  printed.push(String(most))
  step(
    at('console.log(roomsNeeded(meetings))'),
    'print',
    points.length ? `Every point has been swept: at most ${plural(most, 'room')} ${most === 1 ? 'was' : 'were'} in use at once. Print ${most}.` : `No meeting ever needs a room. Print ${most}.`,
    { rooms, most },
  )

  const answer = first === null ? [most] : [most, first]
  const text = first === null ? `No room is ever needed, so the answer is 0 rooms: every meeting ends as soon as it starts.` : `At most ${plural(most, 'room')} ${most === 1 ? 'is' : 'are'} in use at once, first at time ${first}.`
  return recorder.finish({ answer, text }, { counted: `${plural(points.length, 'point')} sorted and swept once, ${plural(meetings.length - empty.length, 'meeting')} giving two each.` })
}

const m = (...pairs) => pairs

export default {
  id: 'line-sweep',
  title: 'Sweeping across meetings: how many rooms at once',
  views: ['intervals', 'variables'],
  inputs: [MEETINGS],
  presets: [
    { label: 'The example', input: { meetings: m([1, 4], [2, 5], [7, 9], [3, 8]) } },
    { label: 'One ends as the next starts', input: { meetings: m([1, 3], [3, 5], [5, 7]) } },
    { label: 'All at once', input: { meetings: m([2, 6], [3, 7], [4, 8], [5, 9]) } },
    { label: 'No overlaps', input: { meetings: m([0, 2], [4, 6], [8, 10]) } },
    { label: 'A meeting of no length', input: { meetings: m([4, 4], [2, 6]) } },
    { label: 'A single meeting', input: { meetings: m([5, 12]) } },
  ],
  random: () => ({ meetings: randomStretches(6, 20) }),
  complexity: {
    time: 'Making the points takes one look at each meeting, and sorting the 2n points costs about 2n log₂ 2n comparisons; the sweep looks at each point once, so the sort is the bigger cost.',
    space: 'Two points for each meeting, kept in one list: memory grows in step with the number of meetings.',
  },
  trace,
}
