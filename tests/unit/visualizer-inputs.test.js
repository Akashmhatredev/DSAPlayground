import { describe, expect, it } from 'vitest'
import { formatField, inputProblem, parseField, parseInput, randomInteger } from '@/visualizers/inputs'

const score = { name: 'score', label: 'Score', kind: 'number', min: 0, max: 100 }
const list = { name: 'numbers', label: 'Numbers', kind: 'number-list', min: -99, max: 99, minItems: 1, maxItems: 8 }
const basket = { ...list, name: 'prices', min: 0, minItems: 0 }

describe('parseField: a number', () => {
  it.each([
    ['72', 72],
    ['0', 0],
    ['100', 100],
    ['  45  ', 45],
  ])('accepts %j', (text, value) => {
    expect(parseField(score, text)).toEqual({ value })
  })

  it('accepts a negative number when the range allows one', () => {
    expect(parseField({ ...score, min: -10 }, '-4')).toEqual({ value: -4 })
  })

  it.each([
    ['nothing', '', 'Enter a whole number from 0 to 100.'],
    ['only spaces', '   ', 'Enter a whole number from 0 to 100.'],
    ['words', 'seventy', 'Use a whole number, such as 12.'],
    ['a decimal', '7.5', 'Use a whole number, such as 12.'],
    ['two numbers', '7, 8', 'Use a whole number, such as 12.'],
    ['a number written with an e', '1e2', 'Use a whole number, such as 12.'],
    ['a number that is too big', '101', 'Use a number from 0 to 100.'],
    ['a number that is too small', '-1', 'Use a number from 0 to 100.'],
  ])('rejects %s and says what is allowed', (label, text, error) => {
    expect(parseField(score, text)).toEqual({ error })
  })
})

describe('parseField: a list of numbers', () => {
  it.each([
    ['4, 9, 2', [4, 9, 2]],
    ['4,9,2', [4, 9, 2]],
    ['4 9 2', [4, 9, 2]],
    ['  4 ,  9 ', [4, 9]],
    ['-5, -2, -9', [-5, -2, -9]],
    ['7', [7]],
    ['4, 9,', [4, 9]],
  ])('reads %j', (text, value) => {
    expect(parseField(list, text)).toEqual({ value })
  })

  it('reads an empty box as an empty list, where an empty list is allowed', () => {
    expect(parseField(basket, '')).toEqual({ value: [] })
    expect(parseField(basket, '   ')).toEqual({ value: [] })
  })

  it('rejects an empty box where at least one number is needed', () => {
    expect(parseField(list, '')).toEqual({ error: 'Enter at least one number.' })
  })

  it('says how many are needed when it is more than one', () => {
    expect(parseField({ ...list, minItems: 2 }, '4')).toEqual({ error: 'Enter at least 2 numbers.' })
  })

  it.each([
    ['words', '4, nine, 2'],
    ['a decimal', '4, 9.5'],
    ['brackets', '[4, 9, 2]'],
    ['a stray sign', '4, -, 2'],
  ])('rejects %s and shows what a list looks like', (label, text) => {
    expect(parseField(list, text)).toEqual({ error: 'Use whole numbers separated by commas, such as 4, 9, 2.' })
  })

  it('enforces the size limit, and gives the reason for it', () => {
    expect(parseField(list, '1, 2, 3, 4, 5, 6, 7, 8')).toEqual({ value: [1, 2, 3, 4, 5, 6, 7, 8] })
    expect(parseField(list, '1, 2, 3, 4, 5, 6, 7, 8, 9')).toEqual({
      error: 'Use at most 8 numbers, so that every step stays easy to follow.',
    })
  })

  it('rejects a number outside the range, and gives the range', () => {
    expect(parseField(list, '4, 100')).toEqual({ error: 'Every number must be from -99 to 99.' })
    expect(parseField(basket, '4, -1')).toEqual({ error: 'Every number must be from 0 to 99.' })
  })
})

describe('formatField', () => {
  it('writes a value the way a learner would type it', () => {
    expect(formatField(score, 72)).toBe('72')
    expect(formatField(list, [4, 9, 2])).toBe('4, 9, 2')
    expect(formatField(basket, [])).toBe('')
  })

  it('round-trips: what it writes is read back as the same value', () => {
    for (const value of [[4, 9, 2], [-5], [0, 0, 0]]) {
      expect(parseField(list, formatField(list, value))).toEqual({ value })
    }
    expect(parseField(score, formatField(score, 100))).toEqual({ value: 100 })
  })
})

describe('parseInput', () => {
  const fields = [score, list]

  it('reads every field when all are valid', () => {
    expect(parseInput(fields, { score: '72', numbers: '4, 9' })).toEqual({
      valid: true,
      values: { score: 72, numbers: [4, 9] },
      errors: {},
      fixes: {},
    })
  })

  it('reports each field that is wrong, and still reads the ones that are right', () => {
    const result = parseInput(fields, { score: 'high', numbers: '4, 9' })

    expect(result.valid).toBe(false)
    expect(result.values).toEqual({ numbers: [4, 9] })
    expect(result.errors).toEqual({ score: 'Use a whole number, such as 12.' })
  })

  it('treats a field that was never typed in as empty', () => {
    expect(parseInput(fields, { numbers: '4' }).errors.score).toBe('Enter a whole number from 0 to 100.')
  })
})

describe('inputProblem', () => {
  const fields = [score, list]

  it('finds nothing wrong with an input that follows the rules', () => {
    expect(inputProblem(fields, { score: 72, numbers: [4, 9, 2] })).toBeNull()
  })

  it.each([
    ['a missing value', { score: 72 }, '"numbers" is missing'],
    ['a value out of range', { score: 101, numbers: [1] }, '"score": Use a number from 0 to 100.'],
    ['a list that is too long', { score: 1, numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9] }, '"numbers": Use at most 8 numbers'],
    ['a value nobody asked for', { score: 1, numbers: [1], extra: 5 }, '"extra" is not an input of this visualizer'],
    ['no input at all', undefined, '"score" is missing'],
  ])('reports %s', (label, input, problem) => {
    expect(inputProblem(fields, input)).toContain(problem)
  })
})

describe('randomInteger', () => {
  it('stays inside the range, ends included', () => {
    const seen = new Set()
    for (let count = 0; count < 500; count += 1) seen.add(randomInteger(3, 6))

    expect([...seen].sort()).toEqual([3, 4, 5, 6])
  })

  it('gives the only possible number when the range is one number wide', () => {
    expect(randomInteger(7, 7)).toBe(7)
  })
})
