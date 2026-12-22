// Tracer test cases for the dp visualizers of step 14. See helpers.js
// and the cases in visualizer-tracers.test.js for the shape of a case:
// { inputs, answer(input), mostSteps(input), codeShows?(input), exhaustive?, changesList? }.
//
// Every answer here is worked out without a table: by trying every choice
// (every set of houses or items, every run of picks, every route), by a
// search, by counting, or by a plain function that calls itself. Where a
// visualizer names one answer among several equally good ones, the rule it
// follows is stated, and the answer here is chosen by that rule from all the
// best ones found by brute force.
import { numberLists, wellSpread, words } from './helpers'

// ------------------------------------------------------------ references

/** fib(n) by a plain loop. */
export function fibOf(n) {
  let [a, b] = [0, 1]
  for (let step = 0; step < n; step += 1) [a, b] = [b, a + b]
  return a
}

/** n! for small n. */
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1))

/** The ways to climb n stairs in steps of 1 to most, by counting arrangements of ones, twos and threes. */
export function climbWays(n, most) {
  let total = 0
  const mostThrees = most >= 3 ? Math.floor(n / 3) : 0
  for (let threes = 0; threes <= mostThrees; threes += 1) {
    for (let twos = 0; 3 * threes + 2 * twos <= n; twos += 1) {
      const ones = n - 3 * threes - 2 * twos
      total += factorial(ones + twos + threes) / (factorial(ones) * factorial(twos) * factorial(threes))
    }
  }
  return total
}

/** Every subset of n things as a whole number whose bit i says whether thing i is in, smallest first. */
const masks = (n) => Array.from({ length: 2 ** n }, (unused, mask) => mask)
const membersOf = (mask, n) => Array.from({ length: n }, (unused, index) => index).filter((index) => (mask >> index) & 1)

/**
 * House robber by trying every set of houses with no two side by side. Among the
 * best sets, the walk back keeps a later house out whenever it can: the set with
 * the smallest mask, reading house n − 1 as the highest bit.
 */
export function robberBest(houses) {
  let best = -1
  let chosen = 0
  for (const mask of masks(houses.length)) {
    if (mask & (mask >> 1)) continue
    const total = membersOf(mask, houses.length).reduce((sum, index) => sum + houses[index], 0)
    if (total > best) [best, chosen] = [total, mask]
  }
  return [best, ...membersOf(chosen, houses.length)]
}

/** The fewest coins for every amount up to `amount`, by a breadth-first search from 0. */
function coinDistances(coins, amount) {
  const dist = Array(amount + 1).fill(Infinity)
  dist[0] = 0
  const queue = [0]
  for (let front = 0; front < queue.length; front += 1) {
    const here = queue[front]
    for (const coin of coins) {
      const next = here + coin
      if (next <= amount && dist[next] === Infinity) {
        dist[next] = dist[here] + 1
        queue.push(next)
      }
    }
  }
  return dist
}

/**
 * Coin change: the fewest coins by a search, then the coins named from the
 * amount down, each time the first coin in the list that leaves an amount one
 * coin cheaper (the order the walk back tries them in).
 */
export function coinAnswer(coins, amount) {
  const dist = coinDistances(coins, amount)
  if (dist[amount] === Infinity) return ['cannot be made']
  const used = []
  let left = amount
  while (left > 0) {
    const coin = coins.find((candidate) => candidate <= left && dist[left - candidate] === dist[left] - 1)
    used.push(coin)
    left -= coin
  }
  return [dist[amount], ...used]
}

/**
 * The knapsack by trying every set of items. Among the best sets, the walk back
 * keeps a later item out whenever it can: the smallest mask, item n as the
 * highest bit. The items are listed from the last to the first, as the walk names them.
 */
export function knapsackBest(items, capacity) {
  let best = -1
  let chosen = 0
  for (const mask of masks(items.length)) {
    const members = membersOf(mask, items.length)
    const weight = members.reduce((sum, index) => sum + items[index][0], 0)
    const value = members.reduce((sum, index) => sum + items[index][1], 0)
    if (weight <= capacity && value > best) [best, chosen] = [value, mask]
  }
  return [best, ...membersOf(chosen, items.length).map((index) => index + 1).reverse()]
}

/**
 * The longest common subsequence by a plain function that calls itself, with
 * the walk back's rule: matching last letters are taken; otherwise leave out
 * the last letter of the first word when that loses nothing, else the second's.
 */
export function lcsAnswer(first, second) {
  const best = (i, j) => {
    if (i === 0 || j === 0) return ''
    if (first[i - 1] === second[j - 1]) return best(i - 1, j - 1) + first[i - 1]
    const up = best(i - 1, j)
    const left = best(i, j - 1)
    return up.length >= left.length ? up : left
  }
  const letters = best(first.length, second.length)
  return [letters.length, letters]
}

/** The length of the longest common subsequence, by trying every subsequence of the first word. */
export function lcsLength(first, second) {
  let longest = 0
  for (const mask of masks(first.length)) {
    const picked = membersOf(mask, first.length).map((index) => first[index])
    if (picked.length > longest && isSubsequence(picked.join(''), second)) longest = picked.length
  }
  return longest
}

/** True when the letters of `part` appear in `whole` in the same order. */
export function isSubsequence(part, whole) {
  let at = 0
  for (const letter of whole) if (at < part.length && part[at] === letter) at += 1
  return at === part.length
}

/**
 * The longest increasing subsequence by trying every set of places. Among the
 * longest, the walk back ends as early as it can and then, place by place
 * backwards, takes the earliest number that works: the sets compared from their
 * last place backwards, the smallest first.
 */
export function lisAnswer(numbers) {
  let chosen = null
  for (const mask of masks(numbers.length)) {
    const places = membersOf(mask, numbers.length)
    if (places.some((place, k) => k > 0 && numbers[places[k - 1]] >= numbers[place])) continue
    if (chosen === null || places.length > chosen.length || (places.length === chosen.length && backwardsSmaller(places, chosen))) chosen = places
  }
  return [chosen.length, ...chosen.map((place) => numbers[place])]
}

function backwardsSmaller(a, b) {
  for (let k = a.length - 1; k >= 0; k -= 1) if (a[k] !== b[k]) return a[k] < b[k]
  return false
}

/** The edit distance by a plain function that calls itself: no table. */
export function editDistanceOf(from, to) {
  const d = (i, j) => {
    if (i === 0) return j
    if (j === 0) return i
    if (from[i - 1] === to[j - 1]) return d(i - 1, j - 1)
    return 1 + Math.min(d(i - 1, j - 1), d(i - 1, j), d(i, j - 1))
  }
  return d(from.length, to.length)
}

/**
 * The edits, by the walk back's rule, from the end: keep matching letters, else
 * change, else delete, else insert, whichever is one cheaper than the place it
 * comes from. The distances come from the plain function above.
 */
export function editAnswer(from, to) {
  const d = (i, j) => editDistanceOf(from.slice(0, i), to.slice(0, j))
  const edits = []
  let [i, j] = [from.length, to.length]
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && from[i - 1] === to[j - 1]) {
      edits.push(`keep ${from[i - 1]}`)
      ;[i, j] = [i - 1, j - 1]
    } else if (i > 0 && j > 0 && d(i, j) === d(i - 1, j - 1) + 1) {
      edits.push(`change ${from[i - 1]} to ${to[j - 1]}`)
      ;[i, j] = [i - 1, j - 1]
    } else if (i > 0 && d(i, j) === d(i - 1, j) + 1) {
      edits.push(`delete ${from[i - 1]}`)
      i -= 1
    } else {
      edits.push(`insert ${to[j - 1]}`)
      j -= 1
    }
  }
  return [d(from.length, to.length), ...edits.reverse()]
}

/** The routes through a grid, moving right or down over open places, counted one by one. */
export function routesThrough(grid) {
  const rows = grid.length
  const columns = grid[0].length
  const walk = (r, c) => {
    if (r >= rows || c >= columns || grid[r][c] === 1) return 0
    if (r === rows - 1 && c === columns - 1) return 1
    return walk(r + 1, c) + walk(r, c + 1)
  }
  return walk(0, 0)
}

// ------------------------------------------------------------ inputs

const gridShown = (grid) => `[${grid.map((row) => `[${row.join(', ')}]`).join(', ')}]`

/** Grids of every size from 1 by 1 to rows by columns, with numbers from 0 to `top`, blocked about one place in five. */
function gridsOf(seed, { rows, columns, count, top = 1, open = 0.8 }) {
  const pick = wellSpread(seed)
  const made = [[[0]], [[1]], Array.from({ length: rows }, () => Array(columns).fill(0))]
  while (made.length < count) {
    const height = pick(1, rows)
    const width = pick(1, columns)
    made.push(Array.from({ length: height }, () => Array.from({ length: width }, () => (pick(1, 100) <= open * 100 ? 0 : pick(1, top)))))
  }
  return made
}

const fibInputs = [0, 1, 2, 3, 4, 5, 6].flatMap((n) => ['plain', 'memo', 'table'].map((method) => ({ n, method })))

const coinInputs = (() => {
  const pick = wellSpread(1402)
  const lists = numberLists({ min: 1, max: 10, minItems: 1, maxItems: 4 }, 1401, 56)
  return [
    { coins: [1, 3, 4], amount: 6 },
    { coins: [4, 6], amount: 7 },
    { coins: [2, 5], amount: 0 },
    { coins: [1], amount: 12 },
    { coins: [10], amount: 12 },
    { coins: [3, 3, 3, 3], amount: 12 },
    ...lists.map((coins) => ({ coins, amount: pick(0, 12) })),
  ]
})()

const knapsackInputs = (() => {
  const pick = wellSpread(1404)
  const made = [
    { items: [[1, 1]], capacity: 1 },
    { items: [[20, 20]], capacity: 6 },
    { items: [[2, 3], [3, 4], [4, 5]], capacity: 5 },
    { items: [[1, 20], [1, 20], [1, 20], [1, 20]], capacity: 6 },
    { items: [[1, 1], [3, 4], [4, 5], [5, 7]], capacity: 6 },
    { items: [[3, 5], [3, 5], [2, 4], [4, 9]], capacity: 6 },
  ]
  while (made.length < 62) {
    const count = pick(1, 4)
    made.push({ items: Array.from({ length: count }, () => [pick(1, 100) <= 85 ? pick(1, 6) : pick(7, 20), pick(1, 20)]), capacity: pick(1, 6) })
  }
  return made
})()

const wordPairs = (seed, minLength, extra) => {
  const firsts = words({ minLength, maxLength: 6, letters: 'ABCD' }, seed, 56)
  const seconds = words({ minLength, maxLength: 6, letters: 'ABCD' }, seed + 1, 56)
  return [...extra, ...firsts.map((first, index) => [first, seconds[index]])]
}

const lcsInputs = wordPairs(1406, 1, [
  ['ABCBDA', 'BDCABA'],
  ['A', 'A'],
  ['A', 'B'],
  ['AAAAAA', 'BBBBBB'],
  ['ABCDEF', 'ABCDEF'],
  ['A B', 'B A'],
  ['abc', 'ABC'],
]).map(([first, second]) => ({ first, second }))

const editInputs = wordPairs(1408, 0, [
  ['HORSE', 'ROS'],
  ['', ''],
  ['', 'ABCDEF'],
  ['ABCDEF', ''],
  ['ABCDEF', 'FEDCBA'],
  ['A', 'A'],
  ['CAT', 'CUT'],
  ['A B', 'AB'],
]).map(([from, to]) => ({ from, to }))

// ------------------------------------------------------------ the cases

export default {
  'fib-dp': {
    inputs: fibInputs,
    exhaustive: true,
    answer: ({ n }) => fibOf(n),
    // The plain way: one step for each call that is a base case, two for each other call, and the print.
    mostSteps: ({ n, method }) => (method === 'table' ? n + 3 : 2 * (2 * fibOf(n + 1) - 1) + 1),
    codeShows: ({ n }) => [`console.log(fib(${n}))`],
  },
  'climbing-stairs': {
    inputs: Array.from({ length: 12 }, (unused, index) => index + 1).flatMap((n) => [2, 3].map((most) => ({ n, most }))),
    exhaustive: true,
    answer: ({ n, most }) => climbWays(n, most),
    mostSteps: ({ n }) => n + 2,
    codeShows: ({ n, most }) => [`console.log(climb(${n}, ${most}))`],
  },
  'house-robber': {
    inputs: [[2, 7, 9, 3, 1], [8], [0], [20, 20, 20, 20, 20, 20, 20, 20], [0, 0, 0], [5, 20, 20, 5], ...numberLists({ min: 0, max: 20, minItems: 1, maxItems: 8 }, 1403, 56)].map((houses) => ({ houses })),
    answer: ({ houses }) => robberBest(houses),
    mostSteps: ({ houses }) => 2 * houses.length + 2,
  },
  'coin-change-dp': {
    inputs: coinInputs,
    answer: ({ coins, amount }) => coinAnswer(coins, amount),
    mostSteps: ({ amount }) => 2 * amount + 2,
    codeShows: ({ coins, amount }) => [`const coins = [${coins.join(', ')}]`, `const amount = ${amount}`],
  },
  knapsack: {
    inputs: knapsackInputs,
    answer: ({ items, capacity }) => knapsackBest(items, capacity),
    mostSteps: ({ items, capacity }) => (items.some((item) => item.length !== 2) ? 2 : items.length * (capacity + 2) + 3),
    codeShows: ({ items, capacity }) => [`const items = ${gridShown(items)}`, `const capacity = ${capacity}`],
  },
  lcs: {
    inputs: lcsInputs,
    answer: ({ first, second }) => lcsAnswer(first, second),
    mostSteps: ({ first, second }) => 2 + first.length * (second.length + 1) + first.length + second.length,
    codeShows: ({ first, second }) => [`lcs('${first}', '${second}')`],
  },
  lis: {
    inputs: [[3, 1, 4, 1, 5, 9, 2, 6], [7], [0], [5, 5, 5], [9, 7, 5, 3], [0, 1, 2, 3, 4, 5, 6, 7], [20, 19, 18, 17, 16, 15, 14, 13], ...numberLists({ min: 0, max: 20, minItems: 1, maxItems: 8 }, 1405, 56)].map((numbers) => ({ numbers })),
    answer: ({ numbers }) => lisAnswer(numbers),
    mostSteps: ({ numbers }) => 2 * numbers.length + 2,
  },
  'edit-distance': {
    inputs: editInputs,
    answer: ({ from, to }) => editAnswer(from, to),
    mostSteps: ({ from, to }) => 3 + from.length * (to.length + 1) + from.length + to.length,
    codeShows: ({ from, to }) => [`const from = '${from}'`, `const to = '${to}'`],
  },
  'grid-paths': {
    inputs: [
      ...gridsOf(1409, { rows: 4, columns: 5, count: 56 }).map((grid) => ({ grid })),
      { grid: [[1, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] },
      { grid: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 1]] },
      { grid: [[0, 0, 1], [0, 1, 0], [1, 0, 0]] },
      { grid: [[0], [0], [0], [0]] },
    ],
    answer: ({ grid }) => routesThrough(grid),
    mostSteps: ({ grid }) => grid.length * grid[0].length + 2,
    codeShows: ({ grid }) => [`const grid = ${gridShown(grid)}`],
  },
}
