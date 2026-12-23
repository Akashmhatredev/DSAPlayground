// The interview questions that span several topics, checked like the lessons'
// own: the format, the words (nothing used before the lesson that teaches it),
// and the code, run through the playground's runner core.
import { describe, expect, it } from 'vitest'
import crossTopic from '@/content/interview/crossTopic'
import { modules } from '@/content/curriculum'
import { pickCode } from '@/content/schema'
import { validateCrossTopic } from '@/content/validate'
import { runExerciseTests, runProgram } from './content/runner'

const files = import.meta.glob('/src/content/lessons/*/*.js', { eager: true, import: 'default' })
const lessons = Object.entries(files).map(([path, lesson]) => {
  const [, module, id] = path.match(/lessons\/([^/]+)\/([^/]+)\.js$/)
  return { module, id, lesson }
})

describe('questions that span several topics', () => {
  it('follow the format, name real topics and use no word before it is taught', () => {
    expect(validateCrossTopic(crossTopic, { modules, lessons })).toEqual([])
  })

  it('are enough to practise with: at least twelve, at every level, of at least four types', () => {
    expect(crossTopic.length).toBeGreaterThanOrEqual(12)
    for (const level of ['beginner', 'intermediate', 'advanced']) {
      expect(crossTopic.filter((question) => question.level === level).length, level).toBeGreaterThanOrEqual(3)
    }
    expect(new Set(crossTopic.map((question) => question.type)).size).toBeGreaterThanOrEqual(4)
  })

  it('have code that runs, and output questions that print the same every time', () => {
    for (const question of crossTopic) {
      if (question.snippet) expect(runProgram(pickCode(question.snippet)).error, `${question.id} snippet`).toBeNull()
      if (question.code && question.type !== 'coding') expect(runProgram(pickCode(question.code)).error, `${question.id} answer`).toBeNull()
      if (question.type === 'output') {
        const first = runProgram(pickCode(question.snippet)).printed
        expect(first.length, `${question.id} prints nothing`).toBeGreaterThan(0)
        expect(runProgram(pickCode(question.snippet)).printed).toEqual(first)
      }
    }
  })

  const coding = crossTopic.filter((question) => question.type === 'coding' && question.run)

  it.each(coding.map((question) => [question.id, question]))('"%s": the model answer passes every test, and the starter fails one', (questionId, question) => {
    const solved = runExerciseTests(pickCode(question.code), question.run)
    expect(solved.error).toBeNull()
    for (const result of solved.results) expect(result.status, `${result.call} ${result.difference || result.error?.message || ''}`).toBe('passed')

    const started = runExerciseTests(pickCode(question.run.starter), question.run)
    expect(started.error).toBeNull()
    expect(started.results.filter((result) => result.status !== 'passed').length).toBeGreaterThan(0)
  })
})
