// Tracer test cases for the greedy-monotonic visualizers of step 14. See helpers.js
// and the cases in visualizer-tracers.test.js for the shape of a case:
// { inputs, answer(input), mostSteps(input), codeShows?(input), exhaustive?, changesList? }.
//
// Every answer here is worked out a different way from the tracer's own code:
// division instead of taking one coin at a time, picking the earliest end
// among the meetings left instead of sorting, a search of every reachable
// position, trying every mix of coins, and plain double loops.
import { numberLists, wellSpread } from './helpers'

// ---------------------------------------------------------- reference answers

/** Largest coin first, by division: as many of each coin as fit, largest first. Gives { taken, left }. */
export function largestFirstByDivision(coins, amount) {
  const order = [...coins].sort((a, b) => b - a)
  const taken = []
  let left = amount
  for (const coin of order) {
    const times = Math.floor(left / coin)
    for (let k = 0; k < times; k += 1) taken.push(coin)
    left -= times * coin
  }
  return { taken, left }
}

/** The fewest coins that add up to `amount`, by trying every mix of the coins, or 'none'. */
export function fewestByEveryMix(coins, amount) {
  const kinds = [...new Set(coins)]
  let fewest = Infinity
  const tryFrom = (kind, left, used) => {
    if (kind === kinds.length) {
      if (left === 0) fewest = Math.min(fewest, used)
      return
    }
    for (let times = 0; times * kinds[kind] <= left; times += 1) tryFrom(kind + 1, left - times * kinds[kind], used + times)
  }
  tryFrom(0, amount, 0)
  return fewest === Infinity ? 'none' : fewest
}

/** Whether two meetings can both be kept: one ends before (or just as) the other starts. */
export const apart = (a, b) => a[1] <= b[0] || b[1] <= a[0]

/**
 * The meetings the earliest-end rule keeps, found by picking, again and again, the meeting
 * left that fits and ends first (on a tie, the one that starts first, then the first typed).
 */
export function earliestEndPicks(meetings) {
  const left = meetings.map((meeting, index) => ({ meeting, index }))
  const kept = []
  let lastEnd = -Infinity
  for (;;) {
    const fits = left.filter(({ meeting }) => meeting[0] >= lastEnd)
    if (fits.length === 0) return kept
    const key = ({ meeting, index }) => [meeting[1], meeting[0], index]
    const earlier = (a, b) => {
      const [x, y] = [key(a), key(b)]
      const differ = x.findIndex((part, place) => part !== y[place])
      return differ !== -1 && x[differ] < y[differ]
    }
    const next = fits.reduce((best, candidate) => (earlier(candidate, best) ? candidate : best))
    kept.push(next.meeting)
    lastEnd = next.meeting[1]
    left.splice(left.indexOf(next), 1)
  }
}

/** The size of the largest set of meetings with no two overlapping, by trying every set. */
export function largestApartSet(meetings) {
  let largest = 0
  for (let pattern = 0; pattern < 2 ** meetings.length; pattern += 1) {
    const chosen = meetings.filter((unused, index) => (pattern >> index) & 1)
    if (chosen.every((a, i) => chosen.every((b, j) => i >= j || apart(a, b)))) largest = Math.max(largest, chosen.length)
  }
  return largest
}

/** Every position the jumps can reach from position 0, found by a search. */
export function reachable(jumps) {
  const seen = new Set([0])
  const todo = [0]
  while (todo.length) {
    const at = todo.pop()
    for (let hop = 1; hop <= jumps[at]; hop += 1) {
      const to = at + hop
      if (to < jumps.length && !seen.has(to)) {
        seen.add(to)
        todo.push(to)
      }
    }
  }
  return seen
}

/** For each position, the first greater number to its right (or -1), or the gap to it (or 0), by a plain double loop. */
export function nextGreaterPlain(numbers, ask) {
  return numbers.map((number, i) => {
    for (let j = i + 1; j < numbers.length; j += 1) if (numbers[j] > number) return ask === 'value' ? numbers[j] : j - i
    return ask === 'value' ? -1 : 0
  })
}

/** The largest rectangle under the bars, by trying every stretch of bars. */
export function largestRectanglePlain(heights) {
  let best = 0
  for (let from = 0; from < heights.length; from += 1) {
    let lowest = Infinity
    for (let to = from; to < heights.length; to += 1) {
      lowest = Math.min(lowest, heights[to])
      best = Math.max(best, lowest * (to - from + 1))
    }
  }
  return best
}

/** The largest number in each window of k, by looking at every number of every window. */
export function windowMaxPlain(numbers, k) {
  const result = []
  for (let start = 0; start + k <= numbers.length; start += 1) result.push(Math.max(...numbers.slice(start, start + k)))
  return result
}

// ---------------------------------------------------------- inputs

/** Lists of meetings: one at the smallest and largest limits, then repeatable random ones of every length. */
export function meetingLists(seed, count = 60) {
  const pick = wellSpread(seed)
  const made = [[[0, 0]], [[20, 20]], [[0, 20]], Array(6).fill([0, 20]), Array(6).fill([0, 0]), [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], [[3, 3], [1, 3], [3, 5], [3, 3]], [[15, 19], [13, 13], [6, 11], [20, 20], [19, 20]]]
  while (made.length < count) {
    made.push(
      Array.from({ length: pick(1, 6) }, () => {
        const start = pick(0, 20)
        return [start, Math.min(20, start + pick(0, 9))]
      }),
    )
  }
  return made
}

const coinLists = (limits, seed) => [...numberLists(limits, seed, 30), ...numberLists({ ...limits, max: 12 }, seed + 1, 30)]
const meetingsText = (meetings) => `[${meetings.map(([start, end]) => `[${start}, ${end}]`).join(', ')}]`

export default {
  'greedy-coins': {
    inputs: coinLists({ min: 1, max: 50, minItems: 1, maxItems: 5 }, 1401).flatMap((coins, round) => [0, 30, 1 + ((round * 7) % 29)].map((amount) => ({ coins, amount }))),
    answer: ({ coins, amount }) => {
      const { taken, left } = largestFirstByDivision(coins, amount)
      return [taken.length, left, ...taken]
    },
    mostSteps: ({ coins, amount }) => 6 + amount + coins.length,
    codeShows: ({ coins, amount }) => [`payLargestFirst([${coins.join(', ')}], ${amount})`],
    // The coins are drawn sorted, largest first, as the code's copy is.
    changesList: true,
  },
  'interval-scheduling': {
    inputs: meetingLists(1403).map((meetings) => ({ meetings })),
    answer: ({ meetings }) => {
      const kept = earliestEndPicks(meetings)
      return [kept.length, ...kept.map(([start, end]) => `${start}-${end}`)]
    },
    mostSteps: ({ meetings }) => 6 + meetings.length,
    codeShows: ({ meetings }) => [`mostMeetings(${meetingsText(meetings)})`],
  },
  'jump-game': {
    inputs: numberLists({ min: 0, max: 4, minItems: 1, maxItems: 8 }, 1405, 90).map((jumps) => ({ jumps })),
    answer: ({ jumps }) => reachable(jumps).has(jumps.length - 1),
    mostSteps: ({ jumps }) => 4 + 2 * jumps.length,
    codeShows: ({ jumps }) => [`canReachEnd([${jumps.join(', ')}])`],
  },
  'greedy-vs-best': {
    inputs: coinLists({ min: 1, max: 20, minItems: 1, maxItems: 4 }, 1407).flatMap((coins, round) => [1, 20, 2 + ((round * 5) % 18)].map((amount) => ({ coins, amount }))),
    answer: ({ coins, amount }) => {
      const { taken, left } = largestFirstByDivision(coins, amount)
      return [left > 0 ? 'stuck' : taken.length, fewestByEveryMix(coins, amount)]
    },
    mostSteps: ({ coins, amount }) => 9 + coins.length + amount,
    codeShows: ({ coins, amount }) => [`const coins = [${coins.join(', ')}]`, `const amount = ${amount}`],
    // The first way draws its sorted copy of the coins, largest first.
    changesList: true,
  },
  'next-greater': {
    inputs: numberLists({ min: 0, max: 20, minItems: 1, maxItems: 8 }, 1409, 50).flatMap((numbers, round) => [{ numbers, ask: round % 2 ? 'days' : 'value' }, ...(round % 5 === 0 ? [{ numbers, ask: round % 2 ? 'value' : 'days' }] : [])]),
    answer: ({ numbers, ask }) => nextGreaterPlain(numbers, ask),
    mostSteps: ({ numbers }) => 3 + 3 * numbers.length,
    codeShows: ({ numbers, ask }) => [`${ask === 'value' ? 'nextGreater' : 'daysToWait'}([${numbers.join(', ')}])`],
  },
  histogram: {
    inputs: numberLists({ min: 0, max: 9, minItems: 1, maxItems: 8 }, 1411, 70).map((heights) => ({ heights })),
    answer: ({ heights }) => largestRectanglePlain(heights),
    mostSteps: ({ heights }) => 6 + 3 * heights.length,
    codeShows: ({ heights }) => [`largestRectangle([${heights.join(', ')}])`],
  },
  'window-max': {
    inputs: numberLists({ min: 0, max: 20, minItems: 1, maxItems: 8 }, 1413, 40).flatMap((numbers, round) => [1 + (round % 4), 1 + ((round + 2) % 4)].map((k) => ({ numbers, k }))),
    answer: ({ numbers, k }) => windowMaxPlain(numbers, k),
    mostSteps: ({ numbers }) => 3 + 3 * numbers.length,
    codeShows: ({ numbers, k }) => [`windowMax([${numbers.join(', ')}], ${k})`],
  },
}
