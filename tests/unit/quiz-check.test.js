import { describe, expect, it } from 'vitest'
import {
  PASS_MARK,
  QUESTION_TYPES,
  bugLines,
  checkAnswer,
  isAnswered,
  normalizeBlank,
  normalizeOutput,
  percentOf,
  scoreQuiz,
  startingOrder,
} from '@/quiz/check'
import { pickCode } from '@/content/schema'
import { fixtureLesson } from './fixtures/lesson'

const [choice, output, bug, blank, order] = fixtureLesson.quiz

describe('the kinds of question', () => {
  it('are the five the quiz engine knows', () => {
    expect(QUESTION_TYPES).toEqual(['choice', 'output', 'bug', 'blank', 'order'])
  })
})

describe('normalizeOutput', () => {
  it.each([
    ['9\n3', '9\n3'],
    ['9\n3\n', '9\n3'],
    ['9  \n3   \n\n\n', '9\n3'],
    ['\n\n9\n3', '9\n3'],
    ['', ''],
    [null, ''],
  ])('reads %j as %j', (typed, expected) => {
    expect(normalizeOutput(typed)).toBe(expected)
  })

  it('keeps what matters: the order of the lines, capitals and spaces inside a line', () => {
    expect(normalizeOutput('3\n9')).not.toBe(normalizeOutput('9\n3'))
    expect(normalizeOutput('Hello, Asha')).not.toBe(normalizeOutput('hello, asha'))
    expect(normalizeOutput('Lift off!')).not.toBe(normalizeOutput('Liftoff!'))
  })
})

describe('normalizeBlank', () => {
  it('evens out the spacing', () => {
    expect(normalizeBlank('  numbers[0]  ')).toBe('numbers[0]')
    expect(normalizeBlank('items.length  -   1')).toBe('items.length - 1')
  })

  it('keeps capital letters, because they matter in code', () => {
    expect(normalizeBlank('Const')).not.toBe(normalizeBlank('const'))
  })
})

describe('isAnswered', () => {
  it.each([
    ['a choice with an option picked', choice, 0, true],
    ['a choice with nothing picked', choice, null, false],
    ['an output with something typed', output, '9', true],
    ['an output with only spaces typed', output, '   ', false],
    ['a bug with a line picked', bug, 2, true],
    ['a bug with nothing picked', bug, null, false],
    ['a blank with something typed', blank, '0', true],
    ['a blank left empty', blank, '', false],
    ['an order with every step placed', order, [2, 0, 1], true],
    ['an order with a step missing', order, [0, 1], false],
  ])('%s', (label, question, answer, expected) => {
    expect(isAnswered(question, answer)).toBe(expected)
  })
})

describe('checkAnswer: choice', () => {
  it('accepts the correct option and no other', () => {
    expect(choice.options.map((option, index) => checkAnswer(choice, index))).toEqual([true, false, false])
  })

  it('rejects no answer, and an option that does not exist', () => {
    expect(checkAnswer(choice, null)).toBe(false)
    expect(checkAnswer(choice, 9)).toBe(false)
  })
})

describe('checkAnswer: output', () => {
  it('accepts exactly what the code prints', () => {
    expect(checkAnswer(output, '9\n3')).toBe(true)
  })

  it('forgives a line break at the end and spaces at the ends of lines', () => {
    expect(checkAnswer(output, '9\n3\n')).toBe(true)
    expect(checkAnswer(output, '9  \n3 ')).toBe(true)
  })

  it.each([
    ['the lines in the wrong order', '3\n9'],
    ['a line missing', '9'],
    ['an extra line', '9\n3\n1'],
    ['the lines joined into one', '9 3'],
    ['a different number', '9\n4'],
    ['nothing', ''],
  ])('rejects %s', (label, typed) => {
    expect(checkAnswer(output, typed)).toBe(false)
  })
})

describe('checkAnswer: bug', () => {
  it('accepts the line that is wrong and no other', () => {
    expect([1, 2, 3].map((line) => checkAnswer(bug, line))).toEqual([false, true, false])
  })

  it('reads the lines from the code, or from plain steps when the question has those', () => {
    expect(bugLines(bug, pickCode)).toEqual(['const scores = [7, 3, 9]', 'const last = scores.length', 'console.log(scores[last])'])
    expect(bugLines({ steps: ['First.', 'Second.', 'Third.'] }, pickCode)).toEqual(['First.', 'Second.', 'Third.'])
  })
})

describe('checkAnswer: blank', () => {
  it('accepts an accepted answer, whatever the spacing round it', () => {
    expect(checkAnswer(blank, '0')).toBe(true)
    expect(checkAnswer(blank, '  0 ')).toBe(true)
  })

  it('accepts any one of several accepted answers', () => {
    const question = { ...blank, answers: ['numbers[0]', '-Infinity'] }

    expect(checkAnswer(question, 'numbers[0]')).toBe(true)
    expect(checkAnswer(question, '-Infinity')).toBe(true)
    expect(checkAnswer(question, 'numbers[1]')).toBe(false)
  })

  it('rejects anything else, including the right word with the wrong capitals', () => {
    expect(checkAnswer(blank, '1')).toBe(false)
    expect(checkAnswer({ ...blank, answers: ['const'] }, 'Const')).toBe(false)
  })
})

describe('checkAnswer: order', () => {
  it('accepts the steps in the right order and no other arrangement', () => {
    expect(checkAnswer(order, [0, 1, 2])).toBe(true)
    expect(checkAnswer(order, [0, 2, 1])).toBe(false)
    expect(checkAnswer(order, [2, 1, 0])).toBe(false)
  })
})

describe('startingOrder', () => {
  const question = (id, size) => ({ id, steps: Array.from({ length: size }, (unused, index) => `Step ${index + 1}.`) })

  it('holds every step exactly once', () => {
    expect([...startingOrder(order)].sort()).toEqual([0, 1, 2])
  })

  it('is the same every time for the same question', () => {
    expect(startingOrder(order)).toEqual(startingOrder(order))
  })

  it('is never already in the right order, whatever the question', () => {
    for (let size = 3; size <= 7; size += 1) {
      for (let number = 0; number < 200; number += 1) {
        const mixed = startingOrder(question(`lesson-quiz-${number}`, size))
        expect(mixed.every((position, index) => position === index), `${number} of size ${size}`).toBe(false)
        expect([...mixed].sort((a, b) => a - b)).toEqual(Array.from({ length: size }, (unused, index) => index))
      }
    }
  })

  it('mixes different questions differently', () => {
    const arrangements = new Set(Array.from({ length: 40 }, (unused, number) => startingOrder(question(`q-${number}`, 5)).join()))

    expect(arrangements.size).toBeGreaterThan(10)
  })
})

describe('scoring', () => {
  it('sets the pass mark at 70%', () => {
    expect(PASS_MARK).toBe(70)
  })

  it.each([
    [[true, true, true, true, true], { correct: 5, total: 5, percent: 100, passed: true }],
    [[true, true, true, true, false], { correct: 4, total: 5, percent: 80, passed: true }],
    [[true, true, true, false, false], { correct: 3, total: 5, percent: 60, passed: false }],
    [[false, false, false, false, false], { correct: 0, total: 5, percent: 0, passed: false }],
  ])('scores %j', (results, expected) => {
    expect(scoreQuiz(results)).toEqual(expected)
  })

  it('passes at exactly 70% and fails just below it', () => {
    const seven = [...Array(7).fill(true), ...Array(3).fill(false)]
    const nearly = [...Array(9).fill(true), ...Array(4).fill(false)]

    expect(scoreQuiz(seven)).toMatchObject({ percent: 70, passed: true })
    // 9 of 13 is 69.2%, which shows as 69% and is not a pass.
    expect(scoreQuiz(nearly)).toMatchObject({ percent: 69, passed: false })
  })

  it('counts an unanswered question as wrong, and an empty quiz as not passed', () => {
    expect(scoreQuiz([true, undefined, true])).toMatchObject({ correct: 2, total: 3 })
    expect(scoreQuiz([])).toEqual({ correct: 0, total: 0, percent: 0, passed: false })
  })

  it('works out a whole-number percentage', () => {
    expect([percentOf(1, 3), percentOf(2, 3), percentOf(0, 0)]).toEqual([33, 67, 0])
  })
})
