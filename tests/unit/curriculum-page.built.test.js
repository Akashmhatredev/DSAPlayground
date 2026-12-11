// The real curriculum has no lessons yet, so the "built" look of the map
// cannot be seen with real data. These tests swap in a tiny curriculum with
// one finished topic, one topic holding a single lesson and one planned topic.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CurriculumPage from '@/pages/CurriculumPage.vue'
import { routerAt } from './helpers'

vi.mock('@/content/curriculum', () => {
  const levels = [{ id: 'beginner', title: 'Beginner', summary: 'Start here.' }]
  const modules = [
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
      lessons: [{ id: 'strings-intro', title: 'What is a string?' }],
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
  const isBuilt = (module) => module.lessons.length > 0

  return {
    levels,
    modules,
    isBuilt,
    modulesByLevel: () => [{ ...levels[0], modules }],
    curriculumTotals: () => ({
      modules: modules.length,
      builtModules: modules.filter(isBuilt).length,
      lessons: modules.reduce((total, module) => total + module.lessons.length, 0),
    }),
  }
})

enableAutoUnmount(afterEach)

async function mountPage() {
  return mount(CurriculumPage, { global: { plugins: [await routerAt('/learn')] } })
}

describe('CurriculumPage with some topics built', () => {
  it('shows how many lessons a built topic has', async () => {
    const wrapper = await mountPage()

    expect(wrapper.find('#topic-arrays .tag').text()).toBe('2 lessons')
    expect(wrapper.find('#topic-strings .tag').text()).toBe('1 lesson')
  })

  it('draws built topics solid and planned topics in outline', async () => {
    const wrapper = await mountPage()

    expect(wrapper.find('#topic-arrays').classes()).not.toContain('is-planned')
    expect(wrapper.find('#topic-arrays .card').classes()).toContain('card-shadow-md')
    expect(wrapper.find('#topic-searching').classes()).toContain('is-planned')
    expect(wrapper.find('#topic-searching .card').classes()).toContain('card-shadow-none')
    expect(wrapper.find('#topic-searching .tag').text()).toBe('Not built yet')
  })

  it('reports the built share of the curriculum from the data', async () => {
    const wrapper = await mountPage()

    expect(wrapper.find('.callout').text()).toContain('2 of 3 topics have lessons so far')
    expect(wrapper.find('.callout').text()).toContain('3 lessons in all')
  })
})
