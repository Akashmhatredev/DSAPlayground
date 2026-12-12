// The step counter's programs. Each count must come from really running the
// code, and must equal the formula worked out independently here.
import { describe, expect, it, vi } from 'vitest'
import { COUNTING_IDS, COUNTING_PROGRAMS, countingProgram, sampleSizes } from '@/visualizers/counting'
import { MAX_STEPS } from '@/visualizers/trace'
import { GROWTH_IDS } from '@/utils/growth'
import { runProgram } from './content/runner'

// The closed forms, written here from scratch, not taken from the programs.
const closedForms = {
  constant: () => 1,
  loop: (n) => n,
  grid: (n) => n * n,
  pairs: (n) => (n * (n - 1)) / 2,
  // The number of binary digits of n: ⌊log₂ n⌋ + 1.
  halving: (n) => n.toString(2).length,
  doubling: (n) => 2 ** n - 1,
}

const range = (from, to) => Array.from({ length: to - from + 1 }, (unused, index) => from + index)

describe('the step counter', () => {
  it('offers six pieces of code, from one step to work that doubles', () => {
    expect(COUNTING_IDS).toEqual(['constant', 'loop', 'grid', 'pairs', 'halving', 'doubling'])
  })

  it('has a closed form in this test for every one of them', () => {
    expect(Object.keys(closedForms)).toEqual([...COUNTING_IDS])
  })

  it('finds a program by its id, and has nothing for an unknown one', () => {
    expect(countingProgram('pairs').label).toBe('Every pair, once')
    expect(countingProgram('nonsense')).toBeNull()
  })
})

describe.each(COUNTING_PROGRAMS.map((program) => [program.id, program]))('counting program "%s"', (id, program) => {
  const { min, max, traceMax, start } = program.sizes
  const sizes = range(min, max)
  const traceable = range(min, Math.min(traceMax, 40))

  it('describes itself: a label, a growth rate, a formula and sensible limits', () => {
    expect(program.label.length).toBeGreaterThan(5)
    expect(GROWTH_IDS).toContain(program.growth)
    expect(program.formula.text).toBeTruthy()
    expect(min).toBe(1)
    expect(traceMax).toBeLessThanOrEqual(max)
    expect(start).toBeGreaterThanOrEqual(min)
    expect(start).toBeLessThanOrEqual(traceMax)
    expect(program.complexity.time).toMatch(/^[A-Z].{30,}\.$/)
    expect(program.complexity.space).toMatch(/^[A-Z].{15,}\.$/)
  })

  it(`counts exactly what the closed form says, for every size from ${min} to ${max}`, () => {
    for (const n of sizes) expect(program.count(n), `n = ${n}`).toBe(closedForms[id](n))
  })

  it('states a formula that agrees with the count', () => {
    for (const n of sizes) expect(program.formula.value(n), `n = ${n}`).toBe(program.count(n))
  })

  it('gets its count by running the code, not by looking up its formula', () => {
    const formula = vi.spyOn(program.formula, 'value')

    program.count(start)
    program.trace(start)

    expect(formula).not.toHaveBeenCalled()
    formula.mockRestore()
  })

  it('shows code that really prints that count when it is run', () => {
    for (const n of traceable) {
      const { printed, error } = runProgram(program.code(n))

      expect(error, `n = ${n}`).toBeNull()
      expect(printed, `n = ${n}`).toEqual([String(closedForms[id](n))])
    }
  })

  it('shows the input size in its code', () => {
    expect(program.code(7)).toMatch(/\b7\b/)
    expect(program.code(7)).not.toBe(program.code(8))
  })

  it('can be followed step by step, ending on the same count', () => {
    for (const n of traceable) {
      const trace = program.trace(n)

      expect(trace.result.answer, `n = ${n}`).toBe(program.count(n))
      expect(trace.steps.at(-1).printed, `n = ${n}`).toEqual([String(program.count(n))])
      expect(trace.result.text, `n = ${n}`).toContain(String(program.count(n)))
    }
  })

  it('gives every step of the walk-through a note, an operation and a line of the code that is not blank', () => {
    for (const n of traceable) {
      const trace = program.trace(n)
      const lines = trace.code.replace(/\n$/, '').split('\n')

      for (const [position, step] of trace.steps.entries()) {
        const where = `n = ${n}, step ${position + 1}`
        expect(step.note, where).toMatch(/^.{8,}[.?!]$/)
        expect(step.operation, where).toMatch(/^[a-z][a-z ]*$/)
        expect(lines[step.line - 1]?.trim(), where).toBeTruthy()
      }
    }
  })

  it('shows the counter going up by exactly one at a time', () => {
    const counts = program
      .trace(Math.min(traceMax, 6))
      .steps.flatMap((step) => step.scopes.flatMap((scope) => scope.variables.filter((variable) => variable.name === 'steps').map((variable) => variable.value)))

    expect(counts[0]).toBe(0)
    counts.forEach((value, index) => {
      if (index > 0) expect([0, 1]).toContain(value - counts[index - 1])
    })
    expect(counts.at(-1)).toBe(program.count(Math.min(traceMax, 6)))
  })

  it('stays short enough to follow at the largest size that can be walked through', () => {
    expect(program.trace(traceMax).steps.length).toBeLessThan(MAX_STEPS / 2)
  })

  it('is fast enough to count at its largest size', () => {
    const began = performance.now()
    program.count(max)

    expect(performance.now() - began).toBeLessThan(500)
  })
})

describe('what the counts show', () => {
  const count = (id, n) => countingProgram(id).count(n)

  it('one step stays one step, whatever the size', () => {
    expect([1, 8, 64].map((n) => count('constant', n))).toEqual([1, 1, 1])
  })

  it('a loop doubles when the input doubles', () => {
    expect(count('loop', 32)).toBe(2 * count('loop', 16))
  })

  it('a loop inside a loop takes four times as long when the input doubles', () => {
    expect(count('grid', 16)).toBe(4 * count('grid', 8))
  })

  it('every pair once is about half of a loop inside a loop', () => {
    expect(count('pairs', 40)).toBe(780)
    expect(count('grid', 40)).toBe(1600)
  })

  it('a halving loop gains one step when the input doubles', () => {
    expect([16, 32, 64, 1024].map((n) => count('halving', n))).toEqual([5, 6, 7, 11])
  })

  it('a function that calls itself twice doubles, and one more, with each extra item', () => {
    expect([1, 2, 3, 4, 5].map((n) => count('doubling', n))).toEqual([1, 3, 7, 15, 31])
    expect(count('doubling', 16)).toBe(65535)
  })

  it('shows the calls that are waiting, the outermost first, while a function calls itself', () => {
    const { steps } = countingProgram('doubling').trace(3)
    const deepest = steps.reduce((most, step) => (step.scopes.length > most.scopes.length ? step : most))

    expect(deepest.scopes.map((scope) => scope.title)).toEqual(['The program', 'explore(3)', 'explore(2)', 'explore(1)'])
    expect(steps.at(-1).scopes.map((scope) => scope.title)).toEqual(['The program'])
  })
})

describe('sampleSizes', () => {
  it('gives every size when there are few', () => {
    expect(sampleSizes(5)).toEqual([1, 2, 3, 4, 5])
    expect(sampleSizes(48)).toHaveLength(48)
  })

  it('spreads about 48 sizes evenly when there are many, keeping the first and the last', () => {
    const sizes = sampleSizes(1024)

    expect(sizes[0]).toBe(1)
    expect(sizes.at(-1)).toBe(1024)
    expect(sizes.length).toBeLessThanOrEqual(48)
    expect(sizes.length).toBeGreaterThan(40)
    for (let index = 1; index < sizes.length; index += 1) expect(sizes[index]).toBeGreaterThan(sizes[index - 1])
  })

  it('can start from a size other than 1', () => {
    expect(sampleSizes(6, 48, 3)).toEqual([3, 4, 5, 6])
  })

  it('gives a single size for a range of one', () => {
    expect(sampleSizes(1)).toEqual([1])
  })
})
