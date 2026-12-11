import { describe, expect, it } from 'vitest'
import { count, listInWords } from '@/utils/words'

describe('count', () => {
  it.each([
    [0, '0 lessons'],
    [1, '1 lesson'],
    [2, '2 lessons'],
    [12, '12 lessons'],
  ])('writes %i as "%s"', (number, words) => {
    expect(count(number, 'lesson')).toBe(words)
  })

  it('uses the plural it is given when adding an s is wrong', () => {
    expect(count(1, 'quiz', 'quizzes')).toBe('1 quiz')
    expect(count(3, 'quiz', 'quizzes')).toBe('3 quizzes')
    expect(count(0, 'try', 'tries')).toBe('0 tries')
  })
})

describe('listInWords', () => {
  it.each([
    [[], ''],
    [['today'], 'today'],
    [['yesterday', 'today'], 'yesterday and today'],
    [['7 Dec', 'yesterday', 'today'], '7 Dec, yesterday and today'],
    [['a', 'b', 'c', 'd'], 'a, b, c and d'],
  ])('writes %j as "%s"', (items, words) => {
    expect(listInWords(items)).toBe(words)
  })
})
