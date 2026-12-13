// The array operations: each checked against JavaScript's own methods, its
// counts checked against the formulas, and its program run for real.
import { describe, expect, it } from 'vitest'
import { OPERATIONS, OPERATION_IDS, operationById, operationCode, operationTrace, runOperation } from '@/visualizers/arrayOps'
import { MAX_STEPS } from '@/visualizers/trace'
import { GROWTH_IDS } from '@/utils/growth'
import { runProgram } from './content/runner'

// Arrays of every length from 0 to 8, with awkward values among them.
const arrays = [[], [5], [5, 5], [0, 99], [4, 9, 2], [7, 7, 7, 7], [4, 9, 2, 7, 5], [1, 2, 3, 4, 5, 6], [9, 0, 9, 0, 9, 0, 9], [3, 8, 1, 6, 9, 2, 7, 4]]
const indexes = (items, extra = 0) => [-2, -1, ...Array.from({ length: items.length + extra }, (unused, index) => index), items.length + extra, items.length + 4]

describe('the operations', () => {
  it('are read, change, insert, delete, add to the end, remove from the end and find', () => {
    expect(OPERATION_IDS).toEqual(['get', 'set', 'insert', 'delete', 'push', 'pop', 'find'])
  })

  it('each say what they need, how they grow and what they cost', () => {
    for (const operation of OPERATIONS) {
      expect(operation.label, operation.id).toMatch(/^[A-Z][a-z ]+$/)
      for (const need of operation.needs) expect(['index', 'value']).toContain(need)
      expect(GROWTH_IDS).toContain(operation.growth)
      expect(operation.cost, operation.id).toMatch(/^[A-Z].{20,}\.$/)
    }
    expect(operationById('insert').growth).toBe('linear')
    expect(operationById('push').growth).toBe('constant')
    expect(operationById('sort')).toBeNull()
  })
})

describe('read a position', () => {
  it('gives what is there, in one step, for every position that exists', () => {
    for (const items of arrays) {
      items.forEach((value, index) => {
        const outcome = runOperation('get', items, { index })
        expect(outcome.printed, `${items} [${index}]`).toEqual([String(value)])
        expect(outcome.counts).toEqual({ moved: 0, visited: 1 })
        expect(outcome.error).toBeNull()
      })
    }
  })

  it('refuses a position that does not exist, and says which ones do', () => {
    expect(runOperation('get', [4, 9, 2], { index: 3 })).toMatchObject({ error: 'There is no position 3. The positions run from 0 to 2.', steps: 0 })
    expect(runOperation('get', [4, 9, 2], { index: -1 }).error).toBe('There is no position -1. The positions run from 0 to 2.')
    expect(runOperation('get', [], { index: 0 }).error).toBe('There is no position 0. The array is empty, so it has no positions at all.')
  })
})

describe('change a position', () => {
  it('changes exactly that position, in one step', () => {
    for (const items of arrays) {
      items.forEach((unused, index) => {
        const expected = [...items]
        expected[index] = 42
        const outcome = runOperation('set', items, { index, value: 42 })
        expect(outcome.items, `${items} [${index}]`).toEqual(expected)
        expect(outcome.steps).toBe(1)
      })
    }
  })

  it('refuses a position that does not exist, and changes nothing', () => {
    for (const items of arrays) {
      for (const index of [-1, items.length, items.length + 3]) {
        const outcome = runOperation('set', items, { index, value: 42 })
        expect(outcome.items, `${items} [${index}]`).toEqual(items)
        expect(outcome.error).toMatch(/^There is no position/)
        expect(outcome.steps).toBe(0)
      }
    }
  })
})

describe('insert at a position', () => {
  it('gives the same array as splice, for every position from the front to just past the end', () => {
    for (const items of arrays) {
      for (let index = 0; index <= items.length; index += 1) {
        const expected = [...items]
        expected.splice(index, 0, 42)
        expect(runOperation('insert', items, { index, value: 42 }).items, `${items} at ${index}`).toEqual(expected)
      }
    }
  })

  it('moves n − i items, then writes once', () => {
    for (const items of arrays) {
      for (let index = 0; index <= items.length; index += 1) {
        expect(runOperation('insert', items, { index, value: 42 }).counts, `${items} at ${index}`).toEqual({ moved: items.length - index, visited: 1 })
      }
    }
  })

  it('moves everything at the front and nothing at the end', () => {
    expect(runOperation('insert', [4, 9, 2, 7], { index: 0, value: 1 }).steps).toBe(5)
    expect(runOperation('insert', [4, 9, 2, 7], { index: 4, value: 1 }).steps).toBe(1)
  })

  it('refuses a position where nothing can go, and changes nothing', () => {
    const outcome = runOperation('insert', [4, 9, 2], { index: 5, value: 1 })

    expect(outcome.items).toEqual([4, 9, 2])
    expect(outcome.error).toBe('An item can be inserted at positions 0 to 3, not at 5.')
    expect(runOperation('insert', [4, 9, 2], { index: -1, value: 1 }).error).toBe('An item can be inserted at positions 0 to 3, not at -1.')
  })

  it('can insert into an empty array, at position 0', () => {
    expect(runOperation('insert', [], { index: 0, value: 6 })).toMatchObject({ items: [6], error: null, steps: 1 })
  })
})

describe('delete at a position', () => {
  it('gives the same array as splice, for every position', () => {
    for (const items of arrays) {
      items.forEach((unused, index) => {
        const expected = [...items]
        expected.splice(index, 1)
        expect(runOperation('delete', items, { index }).items, `${items} at ${index}`).toEqual(expected)
      })
    }
  })

  it('moves n − i − 1 items, then gives up the last place', () => {
    for (const items of arrays) {
      items.forEach((unused, index) => {
        expect(runOperation('delete', items, { index }).counts, `${items} at ${index}`).toEqual({ moved: items.length - index - 1, visited: 1 })
      })
    }
  })

  it('refuses to delete from an empty array, and says so plainly', () => {
    expect(runOperation('delete', [], { index: 0 })).toMatchObject({ items: [], error: 'The array is empty, so there is nothing to delete.', steps: 0 })
  })

  it('refuses a position that does not exist', () => {
    expect(runOperation('delete', [4, 9], { index: 2 }).error).toBe('There is no position 2. The positions run from 0 to 1.')
  })
})

describe('add to the end and remove from the end', () => {
  it('add to the end gives the same array as push, in one step', () => {
    for (const items of arrays) {
      expect(runOperation('push', items, { value: 42 })).toMatchObject({ items: [...items, 42], steps: 1, error: null })
    }
  })

  it('remove from the end gives the same array as pop, in one step', () => {
    for (const items of arrays.filter((candidate) => candidate.length > 0)) {
      expect(runOperation('pop', items)).toMatchObject({ items: items.slice(0, -1), steps: 1, error: null })
    }
  })

  it('refuses to remove from an empty array', () => {
    expect(runOperation('pop', [])).toMatchObject({ items: [], error: 'The array is empty, so there is nothing to remove.', steps: 0 })
  })
})

describe('find a value', () => {
  it('gives the same position as indexOf, after one look for each item up to it', () => {
    for (const items of arrays) {
      for (const value of [...new Set(items), 42]) {
        const position = items.indexOf(value)
        const outcome = runOperation('find', items, { value })
        expect(outcome.printed, `${value} in ${items}`).toEqual([String(position)])
        expect(outcome.counts, `${value} in ${items}`).toEqual({ moved: 0, visited: position === -1 ? items.length : position + 1 })
      }
    }
  })

  it('finds the first of several equal values', () => {
    expect(runOperation('find', [7, 3, 7], { value: 7 }).printed).toEqual(['0'])
  })
})

describe('every operation', () => {
  const cases = arrays.flatMap((items) =>
    OPERATIONS.flatMap((operation) => {
      const spots = operation.needs.includes('index') ? indexes(items, operation.id === 'insert' ? 1 : 0) : [undefined]
      const values = operation.needs.includes('value') ? [items[0] ?? 3, 42] : [undefined]
      return spots.flatMap((index) => values.map((value) => [operation.id, items, { index, value }]))
    }),
  )

  it(`is checked here on ${cases.length} cases`, () => {
    expect(cases.length).toBeGreaterThan(500)
  })

  it('never changes the array it was given', () => {
    for (const [id, items, args] of cases) {
      const frozen = Object.freeze([...items])
      runOperation(id, frozen, args)
      operationTrace(id, frozen, args)
    }
  })

  it('shows code that really prints what the operation printed when it is run', () => {
    for (const [id, items, args] of cases) {
      const outcome = runOperation(id, items, args)
      const { printed, error } = runProgram(operationCode(id, items, args))
      expect(error, `${id} ${JSON.stringify([items, args])}`).toBeNull()
      expect(printed, `${id} ${JSON.stringify([items, args])}`).toEqual(outcome.printed)
    }
  })

  it('records the same outcome whether or not it is being watched', () => {
    for (const [id, items, args] of cases) {
      const { outcome, result } = operationTrace(id, items, args)
      const plain = runOperation(id, items, args)
      expect(outcome, `${id} ${JSON.stringify([items, args])}`).toEqual(plain)
      expect(result.answer).toEqual(plain.items)
    }
  })

  it('gives every step a note, an operation and a line of the code that is not blank', () => {
    for (const [id, items, args] of cases) {
      const trace = operationTrace(id, items, args)
      const lines = trace.code.replace(/\n$/, '').split('\n')
      for (const [position, step] of trace.steps.entries()) {
        const where = `${id} ${JSON.stringify([items, args])} step ${position + 1}`
        expect(step.note, where).toMatch(/^.{8,}[.?!]$/)
        expect(step.operation, where).toMatch(/^[a-z][a-z ]*$/)
        expect(lines[step.line - 1]?.trim(), where).toBeTruthy()
      }
      expect(trace.steps.length).toBeLessThan(MAX_STEPS / 4)
    }
  })

  it('ends its trace by printing what the program prints', () => {
    for (const [id, items, args] of cases) {
      const trace = operationTrace(id, items, args)
      expect(trace.steps.at(-1).printed, `${id} ${JSON.stringify([items, args])}`).toEqual(trace.outcome.printed)
    }
  })

  it('shows one shift step for every move, each with the value just copied and where it came from', () => {
    for (const [id, items, args] of cases.filter(([candidate]) => candidate === 'insert' || candidate === 'delete')) {
      const trace = operationTrace(id, items, args)
      const shifts = trace.steps.filter((step) => step.operation === 'shift')
      expect(shifts.length, `${id} ${JSON.stringify([items, args])}`).toBe(trace.outcome.counts.moved)
      for (const step of shifts) {
        const [{ from, to }] = step.array.moves
        expect(Math.abs(from - to)).toBe(1)
        expect(step.array.cells[to].state).toBe('changed')
        expect(step.line).toBe(id === 'insert' ? 7 : 6)
      }
    }
  })

  it('marks a position that does not exist when it refuses one', () => {
    for (const [id, items, args] of cases) {
      const trace = operationTrace(id, items, args)
      const refusal = trace.steps.find((step) => step.operation === 'refuse')
      expect(Boolean(refusal), `${id} ${JSON.stringify([items, args])}`).toBe(Boolean(trace.outcome.error))
      if (refusal && args.index !== undefined) expect(refusal.array.outside).toBe(args.index)
    }
  })

  it('says what it did in a sentence', () => {
    expect(operationTrace('insert', [4, 9, 2, 7], { index: 1, value: 5 }).result.text).toBe('The array is now [4, 5, 9, 2, 7]: 3 moves and 1 step.')
    expect(operationTrace('get', [4, 9, 2, 7], { index: 2 }).result.text).toBe('Position 2 holds 2: 1 step.')
    expect(operationTrace('find', [4, 9, 2, 7], { value: 8 }).result.text).toBe('8 is not in the array: 4 looks.')
    expect(operationTrace('find', [4, 9, 2, 7], { value: 2 }).result.text).toBe('2 is at position 2: 3 looks.')
    expect(operationTrace('pop', []).result.text).toBe('Refused, so the array is still []. The array is empty, so there is nothing to remove.')
    expect(operationTrace('set', [4, 9], { index: 5, value: 1 }).result.text).toBe('Refused, so the array is still [4, 9]. There is no position 5. The positions run from 0 to 1.')
  })
})
