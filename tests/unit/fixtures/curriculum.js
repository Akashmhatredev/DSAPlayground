// A small stand-in curriculum for tests.
//
// The real curriculum has no lessons yet, so anything that needs lessons to
// exist swaps it for this one:
//
//   vi.mock('@/content/curriculum', async () => ({ ...(await import('./fixtures/curriculum')) }))
//
// It has two topics with lessons (five lessons in all) and one without.

export const levels = [{ id: 'beginner', title: 'Beginner', summary: 'Start here.' }]

export const modules = [
  {
    id: 'arrays',
    title: 'Arrays',
    level: 'beginner',
    summary: 'A list of values kept in order.',
    analogy: 'A row of numbered lockers.',
    topics: ['arrays-and-strings'],
    lessons: [
      { id: 'arrays-intro', title: 'What is an array?' },
      { id: 'array-reading', title: 'Reading and changing items' },
      { id: 'array-inserting', title: 'Adding and removing items' },
    ],
    order: 1,
  },
  {
    id: 'strings',
    title: 'Strings',
    level: 'beginner',
    summary: 'Text, stored as a row of characters.',
    analogy: 'Letter magnets on a fridge door.',
    topics: ['arrays-and-strings'],
    lessons: [
      { id: 'strings-intro', title: 'What is a string?' },
      { id: 'string-searching', title: 'Finding text inside text' },
    ],
    order: 2,
  },
  {
    id: 'searching',
    title: 'Searching',
    level: 'beginner',
    summary: 'Finding one item among many.',
    analogy: 'Looking up a word in a dictionary.',
    topics: ['searching-and-sorting'],
    lessons: [],
    order: 3,
  },
]

export const isBuilt = (module) => module.lessons.length > 0

export const modulesByLevel = () => [{ ...levels[0], modules }]

export const curriculumTotals = () => ({
  modules: modules.length,
  builtModules: modules.filter(isBuilt).length,
  lessons: modules.reduce((total, module) => total + module.lessons.length, 0),
})
