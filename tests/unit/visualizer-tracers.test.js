// Every tracer, checked against the truth. For many inputs, the answer a
// trace reports must equal the answer worked out directly, and for tracers
// that show JavaScript, the code in the panel is really run and must print
// what the trace says it prints.
import { describe, expect, it } from 'vitest'
import { inputProblem } from '@/visualizers/inputs'
import { loadVisualizer, visualizerIds } from '@/visualizers/registry'
import { MAX_STEPS } from '@/visualizers/trace'
import { runProgram } from './content/runner'

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definitions = Object.fromEntries(Object.entries(files).map(([path, definition]) => [path.match(/([^/]+)\.js$/)[1], definition]))

// A small generator of repeatable "random" numbers, so every run tests the same inputs.
function sequence(seed) {
  let state = seed
  return (min, max) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return min + (state % (max - min + 1))
  }
}

/** Lists of every length the field allows, including the awkward ones. */
function lists({ min, max, minItems, maxItems }, seed) {
  const pick = sequence(seed)
  const made = []
  for (let length = minItems; length <= maxItems; length += 1) {
    for (let round = 0; round < 6; round += 1) made.push(Array.from({ length }, () => pick(min, max)))
    if (length > 0) {
      made.push(Array(length).fill(min), Array(length).fill(max), Array(length).fill(0))
      made.push(Array.from({ length }, (unused, index) => index - 3), Array.from({ length }, (unused, index) => 3 - index))
    }
  }
  return made.filter((list) => list.every((number) => number >= min && number <= max))
}

const largest = (numbers) => Math.max(...numbers)
const sum = (numbers) => numbers.reduce((total, number) => total + number, 0)
const grade = (score) => (score >= 90 ? 'A' : score >= 70 ? 'B' : 'C')

// For each visualizer: the inputs to try, and the right answer worked out directly.
const cases = {
  'largest-steps': {
    inputs: lists(definitions['largest-steps'].inputs[0], 11).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => largest(numbers),
    mostSteps: ({ numbers }) => 2 + 3 * numbers.length,
  },
  'basket-total': {
    inputs: [
      ...[0, 1, 40, 999].flatMap((price) => [0, 1, 2, 99].flatMap((quantity) => [0, 3, 99].map((newQuantity) => ({ price, quantity, newQuantity })))),
    ],
    answer: ({ price, quantity, newQuantity }) => [String(price * quantity), String(price * newQuantity)],
    mostSteps: () => 7,
  },
  'grade-branch': {
    inputs: Array.from({ length: 101 }, (unused, score) => ({ score })),
    answer: ({ score }) => grade(score),
    mostSteps: () => 7,
  },
  'sum-loop': {
    inputs: lists(definitions['sum-loop'].inputs[0], 23).map((prices) => ({ prices })),
    answer: ({ prices }) => sum(prices),
    mostSteps: ({ prices }) => 4 + 2 * prices.length,
  },
  'function-call': {
    inputs: lists(definitions['function-call'].inputs[0], 37).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => largest(numbers),
    mostSteps: ({ numbers }) => 6 + 2 * numbers.length,
  },
  'largest-bug': {
    inputs: lists(definitions['largest-bug'].inputs[0], 41).map((numbers) => ({ numbers })),
    // What the code as written really answers: it starts from 0, bug and all.
    answer: ({ numbers }) => Math.max(0, ...numbers),
    mostSteps: ({ numbers }) => 3 + 2 * numbers.length,
  },
}

/** Freezes an input all the way down, so a tracer that changed it would throw. */
const frozen = (input) => Object.freeze(Object.fromEntries(Object.entries(input).map(([name, value]) => [name, Array.isArray(value) ? Object.freeze([...value]) : value])))

describe('the visualizer registry', () => {
  it('finds the six visualizers the foundation lessons use', () => {
    expect(visualizerIds).toEqual(['basket-total', 'function-call', 'grade-branch', 'largest-bug', 'largest-steps', 'sum-loop'])
  })

  it('has a test case for every visualizer, so a new one cannot go unchecked', () => {
    expect(Object.keys(cases).sort()).toEqual([...visualizerIds])
  })

  it.each(visualizerIds.map((id) => [id]))('loads "%s" on demand', async (id) => {
    const definition = await loadVisualizer(id)

    expect(definition).toBe(definitions[id])
    expect(definition.id).toBe(id)
  })

  it.each(['no-such-visualizer', '', undefined, 'constructor', '../trace'])('has nothing for %j', async (id) => {
    await expect(loadVisualizer(id)).resolves.toBeNull()
  })
})

describe.each(visualizerIds.map((id) => [id, definitions[id], cases[id]]))('visualizer "%s"', (id, definition, check) => {
  const inputs = check.inputs

  describe('its definition', () => {
    it('says what it shows and which pictures to draw', () => {
      expect(definition.title.length).toBeGreaterThan(10)
      expect(definition.views.length).toBeGreaterThan(0)
      for (const view of definition.views) expect(['array', 'variables']).toContain(view)
    })

    it('describes every input with a label, limits and a hint that states them', () => {
      expect(definition.inputs.length).toBeGreaterThan(0)
      for (const field of definition.inputs) {
        expect(field.label, field.name).toBeTruthy()
        expect(['number', 'number-list']).toContain(field.kind)
        expect(field.min).toBeLessThanOrEqual(field.max)
        expect(field.hint, field.name).toMatch(/\d/)
        if (field.kind === 'number-list') expect(field.maxItems).toBeLessThanOrEqual(8)
      }
    })

    it('offers presets that all follow its own rules, the worked example first', () => {
      expect(definition.presets.length).toBeGreaterThanOrEqual(3)
      expect(new Set(definition.presets.map((preset) => preset.label)).size).toBe(definition.presets.length)
      for (const preset of definition.presets) expect(inputProblem(definition.inputs, preset.input), preset.label).toBeNull()
    })

    it('only ever makes random inputs that follow its own rules', () => {
      for (let draw = 0; draw < 300; draw += 1) {
        const input = definition.random()
        expect(inputProblem(definition.inputs, input), JSON.stringify(input)).toBeNull()
      }
    })

    it('explains how the work and the memory grow, in sentences', () => {
      expect(definition.complexity.time).toMatch(/^[A-Z].{30,}\.$/)
      expect(definition.complexity.space).toMatch(/^[A-Z].{20,}\.$/)
    })
  })

  describe(`its traces, over ${inputs.length} inputs`, () => {
    it('is being tested on plenty of inputs, including the smallest and the largest allowed', () => {
      expect(inputs.length).toBeGreaterThan(40)
      for (const input of inputs) expect(inputProblem(definition.inputs, input), JSON.stringify(input)).toBeNull()
    })

    it('reports the answer that is worked out directly, every time', () => {
      for (const input of inputs) {
        expect(definition.trace(input).result.answer, JSON.stringify(input)).toEqual(check.answer(input))
      }
    })

    it('says the answer in a sentence', () => {
      for (const input of inputs) {
        const { result } = definition.trace(input)
        expect(result.text, JSON.stringify(input)).toMatch(/^[A-Za-z].{10,}\.$/)
        expect(result.text, JSON.stringify(input)).toContain(String([result.answer].flat()[0]))
      }
    })

    it('gives every step a note, an operation and a line that exists and is not blank', () => {
      for (const input of inputs) {
        const trace = definition.trace(input)
        const lines = trace.code.replace(/\n$/, '').split('\n')

        for (const [position, step] of trace.steps.entries()) {
          const where = `${JSON.stringify(input)} step ${position + 1}`
          expect(step.note, where).toMatch(/^.{8,}[.?!]$/)
          expect(step.operation, where).toMatch(/^[a-z][a-z ]*$/)
          expect(Number.isInteger(step.line), where).toBe(true)
          expect(lines[step.line - 1]?.trim(), where).toBeTruthy()
        }
      }
    })

    it('takes a number of steps that is bounded by the size of the input', () => {
      for (const input of inputs) {
        const steps = definition.trace(input).steps.length
        expect(steps, JSON.stringify(input)).toBeGreaterThanOrEqual(2)
        expect(steps, JSON.stringify(input)).toBeLessThanOrEqual(check.mostSteps(input))
        expect(steps).toBeLessThan(MAX_STEPS / 4)
      }
    })

    it('only ever adds to what has been printed', () => {
      for (const input of inputs) {
        const { steps } = definition.trace(input)
        steps.forEach((step, position) => {
          if (position > 0) expect(step.printed.slice(0, steps[position - 1].printed.length)).toEqual(steps[position - 1].printed)
        })
      }
    })

    it('draws the list exactly as it was given, in every step', () => {
      const [field] = definition.inputs.filter((candidate) => candidate.kind === 'number-list')
      if (!field) return

      for (const input of inputs) {
        for (const step of definition.trace(input).steps) {
          if (step.array) expect(step.array.cells.map((cell) => cell.value)).toEqual(input[field.name])
        }
      }
    })

    it('points only at cells that exist', () => {
      for (const input of inputs) {
        for (const step of definition.trace(input).steps) {
          for (const pointer of step.array?.pointers ?? []) {
            expect(pointer.index).toBeGreaterThanOrEqual(0)
            expect(pointer.index).toBeLessThan(step.array.cells.length)
          }
        }
      }
    })

    it('is a pure function: the same input gives the same trace, and the input is left untouched', () => {
      for (const input of inputs.slice(0, 40)) {
        const first = definition.trace(frozen(input))
        const second = definition.trace(frozen(input))
        expect(second).toEqual(first)
      }
    })

    it('changes the steps when the input changes', () => {
      const [a, b] = [inputs[inputs.length - 1], inputs[inputs.length - 7]]

      expect(JSON.stringify(definition.trace(a).steps)).not.toBe(JSON.stringify(definition.trace(b).steps))
    })
  })

  if (id !== 'largest-steps') {
    describe('the code it shows', () => {
      it('is real JavaScript that prints exactly what the last step says was printed', () => {
        for (const input of inputs) {
          const trace = definition.trace(input)
          const { printed, error } = runProgram(trace.code)

          expect(trace.language).toBe('javascript')
          expect(error, JSON.stringify(input)).toBeNull()
          expect(trace.steps.at(-1).printed, JSON.stringify(input)).toEqual(printed)
        }
      })

      it("contains the learner's own input, so the code and the picture always agree", () => {
        const input = definition.presets[1].input
        const { code } = definition.trace(input)

        for (const value of Object.values(input)) {
          expect(code).toContain(Array.isArray(value) ? `[${value.join(', ')}]` : String(value))
        }
      })
    })
  }
})

describe('largest-steps', () => {
  const definition = definitions['largest-steps']

  it('shows its steps in plain words, not code', () => {
    const trace = definition.trace({ numbers: [4, 9, 2, 7] })

    expect(trace.language).toBe('text')
    expect(trace.code.split('\n').filter(Boolean)).toHaveLength(5)
    expect(trace.code).not.toMatch(/const|let|for \(/)
  })

  it('uses no word that the first lesson has not taught yet', () => {
    const trace = definition.trace({ numbers: [4, 9, 2, 7] })
    // Everything a learner can read: titles, labels, hints, the steps, the notes and the names drawn.
    const shown = [
      definition.title,
      ...definition.inputs.flatMap((field) => [field.label, field.hint]),
      ...definition.presets.map((preset) => preset.label),
      definition.complexity.time,
      definition.complexity.space,
      trace.code,
      trace.result.text,
      ...trace.steps.flatMap((step) => [
        step.note,
        step.operation,
        step.array.name,
        ...step.array.pointers.map((pointer) => pointer.name),
        ...step.scopes.flatMap((scope) => [scope.title, ...scope.variables.map((variable) => variable.name)]),
      ]),
    ]
      .join(' ')
      .toLowerCase()

    for (const word of ['variable', 'value', 'loop', 'condition', 'function', 'iteration', 'assign']) {
      expect(shown, word).not.toContain(word)
    }
  })

  it('remembers the largest number seen so far at every step', () => {
    const numbers = [4, 9, 2, 7]
    const remembered = definition.trace({ numbers }).steps.map((step) => step.scopes[0].variables[0].value)

    // After looking at 4, then 9, then 2, then 7.
    expect(remembered[0]).toBe(4)
    expect(remembered.at(-1)).toBe(9)
    for (const value of remembered) expect(numbers).toContain(value)
    expect([...remembered].sort((a, b) => a - b)).toEqual(remembered)
  })

  it('handles a single number without looking for a next one', () => {
    const trace = definition.trace({ numbers: [6] })

    expect(trace.steps.map((step) => step.line)).toEqual([1, 5])
    expect(trace.result.answer).toBe(6)
  })
})

describe('grade-branch', () => {
  const lines = (score) => definitions['grade-branch'].trace({ score }).steps.map((step) => step.line)

  it('runs exactly one branch, and never the lines of the others', () => {
    expect(lines(95)).toEqual([1, 2, 4, 5, 12])
    expect(lines(72)).toEqual([1, 2, 4, 6, 7, 12])
    expect(lines(40)).toEqual([1, 2, 4, 6, 8, 9, 12])
  })

  it('gets the edges right: 90 and 70 belong to the higher grade', () => {
    const answer = (score) => definitions['grade-branch'].trace({ score }).result.answer

    expect([answer(90), answer(89), answer(70), answer(69)]).toEqual(['A', 'B', 'B', 'C'])
  })
})

describe('sum-loop', () => {
  const definition = definitions['sum-loop']

  it('never runs the loop body for an empty list', () => {
    const trace = definition.trace({ prices: [] })

    expect(trace.steps.map((step) => step.line)).toEqual([1, 2, 4, 8])
    expect(trace.result.answer).toBe(0)
  })

  it('shows the running total after each addition', () => {
    const totals = definition
      .trace({ prices: [3, 5, 2] })
      .steps.filter((step) => step.operation === 'add')
      .map((step) => step.scopes[0].variables.find((variable) => variable.name === 'total').value)

    expect(totals).toEqual([3, 8, 10])
  })
})

describe('function-call', () => {
  const trace = definitions['function-call'].trace({ numbers: [4, 9, 2, 7] })
  const scopes = trace.steps.map((step) => step.scopes.map((scope) => scope.title))

  it('creates the variables of the function at the call and throws them away at the return', () => {
    expect(scopes[0]).toEqual(['The program'])
    expect(scopes[1]).toEqual(['The program', 'Inside largest'])
    expect(scopes.at(-2)).toEqual(['The program'])
    expect(scopes.at(-1)).toEqual(['The program'])
  })

  it('runs the lines in the order the computer does, which is not top to bottom', () => {
    const lines = trace.steps.map((step) => step.line)

    expect(lines.slice(0, 3)).toEqual([1, 13, 2])
    expect(lines.slice(-3)).toEqual([10, 13, 14])
  })

  it('assigns the return value to result', () => {
    const result = trace.steps.at(-1).scopes[0].variables.find((variable) => variable.name === 'result')

    expect(result.value).toBe(9)
  })
})

describe('largest-bug', () => {
  const run = (numbers) => definitions['largest-bug'].trace({ numbers }).result

  it('says honestly when the buggy code happens to be right', () => {
    expect(run([4, 9, 2])).toMatchObject({ answer: 9, correct: true })
    expect(run([4, 9, 2]).text).toContain('really is the largest')
  })

  it('says honestly when the bug shows, and gives the real answer', () => {
    const result = run([-5, -2, -9])

    expect(result).toMatchObject({ answer: 0, correct: false })
    expect(result.text).toContain('the largest number in the list is -2')
  })

  it('judges every input against the truth, not against the code', () => {
    for (const { numbers } of cases['largest-bug'].inputs) {
      const result = run(numbers)
      const truth = numbers.length > 0 && result.answer === Math.max(...numbers)
      expect(result.correct, JSON.stringify(numbers)).toBe(truth)
    }
  })

  it('does not pretend an empty list has a largest number', () => {
    expect(run([])).toMatchObject({ answer: 0, correct: false })
    expect(run([]).text).toContain('there is no largest number at all')
  })
})
