import { describe, expect, it } from 'vitest'
import { DEFAULT_LANGUAGE, LANGUAGES, WORDS_PER_MINUTE, pickCode, proseOf, readingMinutes, wordCount } from '@/content/schema'
import { fixtureLesson } from './fixtures/lesson'

describe('pickCode', () => {
  const sample = { javascript: 'let a = 1', python: 'a = 1' }

  it('teaches in JavaScript', () => {
    expect(DEFAULT_LANGUAGE).toBe('javascript')
    expect(LANGUAGES).toContain('javascript')
  })

  it('gives the JavaScript by default', () => {
    expect(pickCode(sample)).toBe('let a = 1')
  })

  it('gives another language when it is asked for and the sample has it', () => {
    expect(pickCode(sample, 'python')).toBe('a = 1')
  })

  it('falls back to JavaScript when the sample lacks the language', () => {
    expect(pickCode({ javascript: 'let a = 1' }, 'python')).toBe('let a = 1')
  })

  it('gives an empty string for a missing sample instead of throwing', () => {
    expect(pickCode(undefined)).toBe('')
    expect(pickCode({})).toBe('')
  })
})

describe('proseOf', () => {
  it('collects text from strings, lists and nested blocks', () => {
    expect(proseOf(['One.', { type: 'list', items: ['Two.', 'Three.'] }, { type: 'callout', kind: 'note', title: 'Four', text: 'Five.' }])).toEqual([
      'One.',
      'Two.',
      'Three.',
      'Four',
      'Five.',
    ])
  })

  it('leaves out code, ids and test data', () => {
    const part = {
      id: 'an-id',
      level: 'beginner',
      text: 'Kept.',
      code: { javascript: 'const skipped = 1' },
      starter: { javascript: 'const alsoSkipped = 2' },
      tests: [{ args: ['skipped'], returns: 'skipped' }],
      output: ['skipped'],
    }

    expect(proseOf(part)).toEqual(['Kept.'])
  })

  it('finds every kind of writing in a whole lesson', () => {
    const prose = proseOf(fixtureLesson).join(' ')

    for (const words of ['one name for a whole row', 'Think of a row of lockers', 'Counting from one', 'A playlist', 'The first value', 'Index zero']) {
      expect(prose).toContain(words)
    }
    expect(prose).not.toContain('console.log')
  })
})

describe('wordCount and readingMinutes', () => {
  it('counts words without the markings', () => {
    expect(wordCount(['A **loop** uses `while`.', 'Two more.'])).toBe(6)
  })

  it('works the reading time out from the words, never from a number in the lesson', () => {
    expect(fixtureLesson.minutes).toBeUndefined()
    expect(readingMinutes(fixtureLesson)).toBe(Math.max(1, Math.round(wordCount(fixtureLesson) / WORDS_PER_MINUTE)))
  })

  it('is never less than a minute', () => {
    expect(readingMinutes({ intro: ['Short.'] })).toBe(1)
  })

  it('grows with the amount of text', () => {
    const longer = { ...fixtureLesson, intro: [...fixtureLesson.intro, ...Array(60).fill('Ten more words to read in this paragraph of text here.')] }

    expect(readingMinutes(longer)).toBeGreaterThan(readingMinutes(fixtureLesson))
  })
})
