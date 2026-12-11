import { describe, expect, it } from 'vitest'
import { countWords, inlineProblem, parseInline, plainText } from '@/utils/richText'

describe('parseInline', () => {
  it('leaves plain text as one piece', () => {
    expect(parseInline('Nothing special here.')).toEqual([{ type: 'text', text: 'Nothing special here.' }])
  })

  it('marks a word between double asterisks as strong', () => {
    expect(parseInline('A **loop** repeats.')).toEqual([
      { type: 'text', text: 'A ' },
      { type: 'strong', text: 'loop' },
      { type: 'text', text: ' repeats.' },
    ])
  })

  it('marks text between backticks as code', () => {
    expect(parseInline('Use `let` here.')).toEqual([
      { type: 'text', text: 'Use ' },
      { type: 'code', text: 'let' },
      { type: 'text', text: ' here.' },
    ])
  })

  it('handles several markings in one string, in order', () => {
    expect(parseInline('`a` and **b** and `c`').map((piece) => [piece.type, piece.text])).toEqual([
      ['code', 'a'],
      ['text', ' and '],
      ['strong', 'b'],
      ['text', ' and '],
      ['code', 'c'],
    ])
  })

  it('keeps asterisks that are part of code', () => {
    expect(parseInline('`2 ** 3` is 8')).toEqual([
      { type: 'code', text: '2 ** 3' },
      { type: 'text', text: ' is 8' },
    ])
  })

  it('keeps quotation marks and symbols inside code exactly', () => {
    expect(parseInline("`'5' == 5`")).toEqual([{ type: 'code', text: "'5' == 5" }])
  })

  it('gives nothing for an empty string', () => {
    expect(parseInline('')).toEqual([])
  })

  it('never turns angle brackets into anything: they stay as text', () => {
    const pieces = parseInline('<img src=x onerror=alert(1)> and `<b>`')

    expect(pieces[0]).toEqual({ type: 'text', text: '<img src=x onerror=alert(1)> and ' })
    expect(pieces[1]).toEqual({ type: 'code', text: '<b>' })
  })
})

describe('plainText', () => {
  it('removes the markings and keeps the words', () => {
    expect(plainText('A **loop** uses `while`.')).toBe('A loop uses while.')
  })

  it('leaves unmarked text alone', () => {
    expect(plainText('5 * 3 is 15')).toBe('5 * 3 is 15')
  })
})

describe('inlineProblem', () => {
  it('finds nothing wrong with clean text', () => {
    expect(inlineProblem('A **loop** uses `while`, and 5 * 3 is 15.')).toBeNull()
  })

  it('finds a pair of asterisks with no partner', () => {
    expect(inlineProblem('A **loop repeats.')).toMatch(/\*\*/)
  })

  it('finds a backtick with no partner', () => {
    expect(inlineProblem('Use `let here.')).toMatch(/backtick/)
  })
})

describe('countWords', () => {
  it('counts the words a reader reads, not the markings', () => {
    expect(countWords('A **loop** uses `while`.')).toBe(4)
    expect(countWords('')).toBe(0)
  })
})
