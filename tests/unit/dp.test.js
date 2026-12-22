// The dynamic programming visualizers of step 14, checked beyond the shared
// harness in visualizer-tracers.test.js: every number in every finished table
// is worked out again another way, every answer named by walking back is
// valid and as good as trying every choice, and the three ways of working out
// Fibonacci make the number of calls and fill the number of places that their
// formulas say.
import { describe, expect, it } from 'vitest'
import { parseField } from '@/visualizers/inputs'
import climbingStairs from '@/visualizers/definitions/climbing-stairs'
import coinChange from '@/visualizers/definitions/coin-change-dp'
import editDistance from '@/visualizers/definitions/edit-distance'
import fibDp, { memoWork, plainWork, tableWork } from '@/visualizers/definitions/fib-dp'
import gridPaths from '@/visualizers/definitions/grid-paths'
import houseRobber from '@/visualizers/definitions/house-robber'
import knapsack from '@/visualizers/definitions/knapsack'
import lcs from '@/visualizers/definitions/lcs'
import lis from '@/visualizers/definitions/lis'
import cases, { climbWays, editDistanceOf, fibOf, isSubsequence, lcsLength, robberBest, routesThrough } from './cases/dp'

const definitions = { 'fib-dp': fibDp, 'climbing-stairs': climbingStairs, 'house-robber': houseRobber, 'coin-change-dp': coinChange, knapsack, lcs, lis, 'edit-distance': editDistance, 'grid-paths': gridPaths }
const ids = Object.keys(definitions)
const runs = ids.flatMap((id) => [...definitions[id].presets.map((preset) => preset.input), ...cases[id].inputs].map((input) => [id, input, definitions[id].trace(input)]))
const finalTable = (trace) => trace.steps.findLast((step) => step.dp)?.dp.rows
const subsets = (n) => Array.from({ length: 2 ** n }, (unused, mask) => Array.from({ length: n }, (alsoUnused, index) => index).filter((index) => (mask >> index) & 1))

describe('every table drawn', () => {
  it.each(ids.map((id) => [id]))('"%s" has a test case and uses only the pictures it names', (id) => {
    expect(cases[id]).toBeTruthy()
    expect(definitions[id].views).toContain('dp')
  })

  it('points only at places inside the table, and reads only places already filled', () => {
    for (const [id, input, trace] of runs) {
      for (const [position, step] of trace.steps.entries()) {
        if (!step.dp) continue
        const where = `${id} ${JSON.stringify(input)} step ${position + 1}`
        const { rows } = step.dp
        const inside = ([r, c]) => r >= 0 && r < rows.length && c >= 0 && c < rows[r].length
        for (const place of [step.dp.active, ...step.dp.reads, ...step.dp.path, ...step.dp.done, ...step.dp.blocked].filter(Boolean)) expect(inside(place), where).toBe(true)
        for (const [r, c] of step.dp.reads) expect(rows[r][c], where).not.toBeNull()
        if (step.dp.active) expect(rows[step.dp.active[0]][step.dp.active[1]], where).not.toBeNull()
        expect(rows.every((row) => row.length === rows[0].length), where).toBe(true)
      }
    }
  })

  it('fills one place at a time, never changing a place once it is filled', () => {
    for (const [id, input, trace] of runs) {
      if (id === 'lis') continue // its second row, before, is set with its first row: one place of each per step
      let previous = null
      for (const step of trace.steps.filter((candidate) => candidate.dp)) {
        const now = step.dp.rows.flat()
        if (previous && previous.length === now.length) {
          previous.forEach((value, index) => {
            if (value !== null) expect(now[index], `${id} ${JSON.stringify(input)}`).toBe(value)
          })
          const added = now.filter((value, index) => value !== null && previous[index] === null).length
          // Only a first row of zeros or of inserts may be filled in one step.
          if (step.operation !== 'empty row' && step.operation !== 'first row') expect(added, `${id} ${JSON.stringify(input)} ${step.note}`).toBeLessThanOrEqual(1)
        }
        previous = now
      }
    }
  })
})

describe('every number in the finished tables, worked out again another way', () => {
  it('climbing stairs: ways[i] counts the arrangements of steps for every stair i', () => {
    for (const input of cases['climbing-stairs'].inputs) {
      const [row] = finalTable(climbingStairs.trace(input))
      expect(row).toEqual(Array.from({ length: input.n + 1 }, (unused, i) => climbWays(i, input.most)))
    }
  })

  it('house robber: best[i] is the best of every set of houses 0 to i with no two side by side', () => {
    for (const { houses } of cases['house-robber'].inputs) {
      const [row] = finalTable(houseRobber.trace({ houses }))
      expect(row).toEqual(houses.map((unused, i) => robberBest(houses.slice(0, i + 1))[0]))
    }
  })

  it('coin change: fewest[a] is the fewest coins found by trying every handful, or Infinity', () => {
    for (const { coins, amount } of cases['coin-change-dp'].inputs) {
      const [row] = finalTable(coinChange.trace({ coins, amount }))
      // Every multiset of at most `amount` coins, built up one coin count at a time.
      const fewest = Array.from({ length: amount + 1 }, () => Infinity)
      let sums = new Set([0])
      for (let used = 0; used <= amount; used += 1) {
        for (const sum of sums) if (fewest[sum] === Infinity) fewest[sum] = used
        sums = new Set([...sums].flatMap((sum) => coins.map((coin) => sum + coin)).filter((sum) => sum <= amount))
      }
      expect(row).toEqual(fewest)
    }
  })

  it('knapsack: best[i][c] is the best of every set of the first i items that fits in room c', () => {
    for (const { items, capacity } of cases.knapsack.inputs.filter((input) => input.items.every((item) => item.length === 2))) {
      const rows = finalTable(knapsack.trace({ items, capacity }))
      rows.forEach((row, i) =>
        row.forEach((value, c) => {
          const fitting = subsets(i).filter((set) => set.reduce((sum, index) => sum + items[index][0], 0) <= c)
          expect(value).toBe(Math.max(...fitting.map((set) => set.reduce((sum, index) => sum + items[index][1], 0))))
        }),
      )
    }
  })

  it('longest common subsequence: table[i][j] is the longest found by trying every subsequence of the two beginnings', () => {
    for (const { first, second } of cases.lcs.inputs.slice(0, 30)) {
      const rows = finalTable(lcs.trace({ first, second }))
      rows.forEach((row, i) => row.forEach((value, j) => expect(value).toBe(lcsLength(first.slice(0, i), second.slice(0, j)))))
    }
  })

  it('longest increasing subsequence: longest[i] is the longest increasing run of picks ending at place i, and before[i] a place it can come from', () => {
    for (const { numbers } of cases.lis.inputs) {
      const [longest, before] = finalTable(lis.trace({ numbers }))
      numbers.forEach((number, i) => {
        const ending = subsets(i).filter((set) => [...set, i].every((place, k, all) => k === 0 || numbers[all[k - 1]] < numbers[place]))
        expect(longest[i]).toBe(Math.max(...ending.map((set) => set.length + 1)))
        if (before[i] === -1) expect(longest[i]).toBe(1)
        else expect([numbers[before[i]] < number, longest[before[i]] + 1, before[i] < i]).toEqual([true, longest[i], true])
      })
    }
  })

  it('edit distance: table[i][j] is the distance between the two beginnings, from a function with no table', () => {
    for (const { from, to } of cases['edit-distance'].inputs.slice(0, 30)) {
      const rows = finalTable(editDistance.trace({ from, to }))
      rows.forEach((row, i) => row.forEach((value, j) => expect(value).toBe(editDistanceOf(from.slice(0, i), to.slice(0, j)))))
    }
  })

  it('grid paths: ways[r][c] counts the routes to every place one by one, and blocked places are drawn blocked with 0', () => {
    for (const { grid } of cases['grid-paths'].inputs) {
      const trace = gridPaths.trace({ grid })
      const last = trace.steps.findLast((step) => step.dp).dp
      last.rows.forEach((row, r) => row.forEach((value, c) => expect(value).toBe(routesThrough(grid.slice(0, r + 1).map((line) => line.slice(0, c + 1))))))
      const blocked = grid.flatMap((row, r) => row.flatMap((value, c) => (value === 1 ? [[r, c]] : [])))
      expect(last.blocked).toEqual(blocked)
    }
  })
})

describe('every answer named by walking back is valid and the best', () => {
  it('house robber: the houses taken are never side by side and add up to the best total', () => {
    for (const { houses } of cases['house-robber'].inputs) {
      const [total, ...taken] = houseRobber.trace({ houses }).result.answer
      expect(taken.every((house, k) => k === 0 || house - taken[k - 1] >= 2)).toBe(true)
      expect(taken.reduce((sum, house) => sum + houses[house], 0)).toBe(total)
      expect(total).toBe(robberBest(houses)[0])
    }
  })

  it('coin change: the coins named are coins of the list, add up to the amount and are the fewest', () => {
    for (const { coins, amount } of cases['coin-change-dp'].inputs) {
      const trace = coinChange.trace({ coins, amount })
      const { answer } = trace.result
      const [row] = finalTable(trace)
      if (answer[0] === 'cannot be made') {
        expect(row[amount]).toBe(Infinity)
        continue
      }
      const [fewest, ...used] = answer
      expect(used.every((coin) => coins.includes(coin))).toBe(true)
      expect(used.reduce((sum, coin) => sum + coin, 0)).toBe(amount)
      expect([used.length, fewest]).toEqual([row[amount], row[amount]])
    }
  })

  it('knapsack: the items taken fit in the bag and give the best value of every set of items', () => {
    for (const { items, capacity } of cases.knapsack.inputs.filter((input) => input.items.every((item) => item.length === 2))) {
      const [value, ...taken] = knapsack.trace({ items, capacity }).result.answer
      expect(taken.reduce((sum, item) => sum + items[item - 1][0], 0)).toBeLessThanOrEqual(capacity)
      expect(taken.reduce((sum, item) => sum + items[item - 1][1], 0)).toBe(value)
      expect(new Set(taken).size).toBe(taken.length)
      const best = Math.max(...subsets(items.length).filter((set) => set.reduce((sum, index) => sum + items[index][0], 0) <= capacity).map((set) => set.reduce((sum, index) => sum + items[index][1], 0)))
      expect(value).toBe(best)
    }
  })

  it('knapsack: items typed as single numbers are refused by the field, with a reason', () => {
    expect(parseField(knapsack.inputs[0], '3 / 5').error).toBe('Give each row 2 numbers, such as 2 3.')
    expect(parseField(knapsack.inputs[0], '3 4 / 5 6').value).toEqual([[3, 4], [5, 6]])
  })

  it('longest common subsequence: the letters spelled are in both words, in order, and as many as any common subsequence has', () => {
    for (const { first, second } of cases.lcs.inputs) {
      const [length, letters] = lcs.trace({ first, second }).result.answer
      expect(letters).toHaveLength(length)
      expect(isSubsequence(letters, first)).toBe(true)
      expect(isSubsequence(letters, second)).toBe(true)
      expect(length).toBe(lcsLength(first, second))
    }
  })

  it('longest increasing subsequence: the picks come in order from the list, each larger than the last, as many as any increasing run has', () => {
    for (const { numbers } of cases.lis.inputs) {
      const [length, ...picks] = lis.trace({ numbers }).result.answer
      expect(picks).toHaveLength(length)
      expect(picks.every((pick, k) => k === 0 || picks[k - 1] < pick)).toBe(true)
      let at = 0
      for (const number of numbers) if (at < picks.length && picks[at] === number) at += 1
      expect(at).toBe(picks.length)
      const longest = Math.max(...subsets(numbers.length).filter((set) => set.every((place, k) => k === 0 || numbers[set[k - 1]] < numbers[place])).map((set) => set.length))
      expect(length).toBe(longest)
    }
  })

  it('edit distance: the edits really turn the first word into the second, and as many cost 1 as the distance', () => {
    for (const { from, to } of cases['edit-distance'].inputs) {
      const [distance, ...edits] = editDistance.trace({ from, to }).result.answer
      let made = ''
      let at = 0
      for (const edit of edits) {
        const [kind, ...rest] = edit.split(' ')
        if (kind === 'keep') {
          expect(from[at]).toBe(edit.slice(5))
          made += from[at]
          at += 1
        } else if (kind === 'change') {
          expect(from[at]).toBe(edit.slice(7, 8))
          made += edit.at(-1)
          at += 1
        } else if (kind === 'delete') {
          expect(from[at]).toBe(edit.slice(7))
          at += 1
        } else {
          expect(kind).toBe('insert')
          made += edit.slice(7)
        }
        expect(rest.length).toBeGreaterThan(0)
      }
      expect([made, at]).toEqual([to, from.length])
      expect(edits.filter((edit) => !edit.startsWith('keep'))).toHaveLength(distance)
      expect(distance).toBe(editDistanceOf(from, to))
    }
  })

  it('grid paths: the answer is the number of routes counted one by one', () => {
    for (const { grid } of cases['grid-paths'].inputs) expect(gridPaths.trace({ grid }).result.answer).toBe(routesThrough(grid))
  })
})

describe('Fibonacci three ways: the work of each, by running it', () => {
  const tree = (trace) => trace.steps.at(-1).tree?.nodes ?? []

  it('counts the work of each way as its formula says', () => {
    for (let n = 0; n <= 10; n += 1) {
      expect(plainWork(n)).toEqual({ answer: fibOf(n), calls: 2 * fibOf(n + 1) - 1 })
      expect(memoWork(n)).toEqual({ answer: fibOf(n), calls: Math.max(1, 2 * n - 1), remembered: Math.max(0, n - 3) })
      expect(tableWork(n)).toEqual({ answer: fibOf(n), places: n + 1 })
    }
  })

  it('shows exactly the calls it counts, and says the work of all three ways', () => {
    for (let n = 0; n <= 6; n += 1) {
      const plain = fibDp.trace({ n, method: 'plain' })
      const memo = fibDp.trace({ n, method: 'memo' })
      const table = fibDp.trace({ n, method: 'table' })
      expect(tree(plain)).toHaveLength(plainWork(n).calls)
      expect(tree(memo)).toHaveLength(memoWork(n).calls)
      expect(tree(memo).filter((node) => node.remembered)).toHaveLength(memoWork(n).remembered)
      expect(tree(plain).some((node) => node.remembered)).toBe(false)
      expect(table.steps.every((step) => step.calls === null && step.tree === null)).toBe(true)
      expect(finalTable(table)[0]).toEqual(Array.from({ length: n + 1 }, (unused, i) => fibOf(i)))
      for (const trace of [plain, memo, table]) {
        expect(trace.counted).toBe(`For fib(${n}), the plain way made ${plainWork(n).calls} call${plainWork(n).calls === 1 ? '' : 's'}, the memo way ${memoWork(n).calls} call${memoWork(n).calls === 1 ? '' : 's'}, and the table filled ${n + 1} place${n === 0 ? '' : 's'}.`)
      }
    }
  })

  it('keeps every answer it works out in the memo, and nothing else', () => {
    for (let n = 0; n <= 6; n += 1) {
      const last = fibDp.trace({ n, method: 'memo' }).steps.at(-1)
      expect(last.maps[0].entries.map((entry) => [entry.key, entry.value])).toEqual(Array.from({ length: Math.max(0, n - 1) }, (unused, k) => [k + 2, fibOf(k + 2)]))
    }
  })

  it('starts and finishes calls one at a time, and the call running is the active one in the tree', () => {
    for (let n = 0; n <= 6; n += 1) {
      for (const method of ['plain', 'memo']) {
        let previous = []
        for (const step of fibDp.trace({ n, method }).steps) {
          const now = step.calls.map((frame) => frame.id)
          const kept = now.filter((id) => previous.includes(id))
          expect(previous.slice(0, kept.length)).toEqual(kept)
          expect(previous.length - kept.length).toBeLessThanOrEqual(1)
          expect(now.length - kept.length).toBeLessThanOrEqual(1)
          if (step.calls.length) {
            expect(step.tree.nodes.find((node) => node.id === step.calls.at(-1).id).state).toBe('active')
            expect(step.calls.slice(0, -1).every((frame) => frame.state === 'waiting')).toBe(true)
          }
          previous = now
        }
        expect(previous).toEqual([])
      }
    }
  })
})
