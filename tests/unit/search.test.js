// Search: matching, ranking and grouping, on a small index built by hand and
// on the real course.
import { describe, expect, it } from 'vitest'
import glossary from 'virtual:glossary'
import summaries from 'virtual:lesson-summaries'
import { findLesson, lessonCatalog } from '@/content/lessons'
import { bank, topicTitle } from '@/interview/bank'
import { MIN_QUERY, buildSearchIndex, groupResults, normalise, search } from '@/search/search'

const small = buildSearchIndex({
  lessons: [
    { id: 'hashing-intro', title: 'Hash tables: a place for every key', moduleTitle: 'Hashing', summary: 'Find any value in one step by its key.' },
    { id: 'binary-search', title: 'Binary search', moduleTitle: 'Searching', summary: 'Halve a sorted list until the value is found.' },
    { id: 'merge-sort', title: 'Merge sort', moduleTitle: 'Sorting', summary: 'Split, sort each half, and merge.' },
  ],
  terms: [{ term: 'hash function', meaning: 'Turns a key into a **number**.', lessonId: 'hashing-intro', lessonTitle: 'Hash tables' }],
  questions: [{ id: 'q-1', question: 'Why is a hash table fast?', level: 'beginner', type: 'concept', topicTitles: ['Hashing'], lessonTitle: 'Hash tables' }],
})

describe('search', () => {
  it('reads text the same whatever its case, accents and punctuation', () => {
    expect(normalise('Rabin–Karp: “rolling” HASH!')).toBe('rabin karp rolling hash')
    expect(normalise('café')).toBe('cafe')
  })

  it('needs a few letters before it searches', () => {
    expect(MIN_QUERY).toBe(2)
    expect(search(small, 'h')).toEqual([])
    expect(search(small, '   ')).toEqual([])
  })

  it('matches the start of words, and every word of the query', () => {
    expect(search(small, 'hash').map((result) => result.item.id ?? result.item.term).sort()).toEqual(['hash function', 'hashing-intro', 'q-1'])
    expect(search(small, 'sor').map((result) => result.item.id)).toEqual(['merge-sort', 'binary-search'])
    expect(search(small, 'hash halve')).toEqual([])
    expect(search(small, 'ash')).toEqual([])
  })

  it('ranks a match in the title above a match in the text', () => {
    const results = search(small, 'search')
    expect(results[0].item.id).toBe('binary-search')
  })

  it('ranks the whole query found in a title highest', () => {
    const [first] = search(small, 'hash function')
    expect(first.item.term).toBe('hash function')
  })

  it('groups results by kind, in a fixed order, leaving out empty kinds', () => {
    expect(groupResults(search(small, 'hash')).map((group) => [group.label, group.results.length])).toEqual([
      ['Lessons', 1],
      ['Words', 1],
      ['Interview questions', 1],
    ])
    expect(groupResults(search(small, 'merge')).map((group) => group.id)).toEqual(['lesson'])
  })
})

describe('search over the whole course', () => {
  const index = buildSearchIndex({
    lessons: lessonCatalog.map((lesson) => ({ ...lesson, summary: summaries[lesson.id] })),
    terms: glossary.map((entry) => ({ ...entry, lessonTitle: findLesson(entry.lessonId).title })),
    questions: bank.map((entry) => ({ ...entry, topicTitles: entry.topics.map(topicTitle), lessonTitle: entry.lesson?.title ?? '' })),
  })

  it('has every lesson, every term and every question in it', () => {
    expect(index.filter((document) => document.kind === 'lesson')).toHaveLength(lessonCatalog.length)
    expect(index.filter((document) => document.kind === 'term')).toHaveLength(glossary.length)
    expect(index.filter((document) => document.kind === 'question')).toHaveLength(bank.length)
  })

  it('finds the lessons a learner would expect first', () => {
    const lessons = (query) => search(index, query).filter((result) => result.kind === 'lesson').map((result) => result.item.id)

    expect(lessons('binary search')[0]).toBe('binary-search')
    expect(lessons('dijkstra')).toContain('dijkstra')
    expect(lessons('knapsack')[0]).toBe('knapsack')
  })

  it('finds the word "stack" in the lesson that teaches it', () => {
    const term = search(index, 'call stack').find((result) => result.kind === 'term')
    expect(term.item.lessonId).toBe(glossary.find((entry) => entry.term.toLowerCase() === 'call stack').lessonId)
  })
})
