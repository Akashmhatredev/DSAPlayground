// The lesson components, drawn from the complete stand-in lesson. Nothing here
// depends on which real lessons exist.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CodeWalkthrough from '@/components/lesson/CodeWalkthrough.vue'
import ExerciseCard from '@/components/lesson/ExerciseCard.vue'
import InterviewQuestion from '@/components/lesson/InterviewQuestion.vue'
import LessonExperiment from '@/components/lesson/LessonExperiment.vue'
import LessonFigure from '@/components/lesson/LessonFigure.vue'
import LessonLearn from '@/components/lesson/LessonLearn.vue'
import LessonPart from '@/components/lesson/LessonPart.vue'
import LessonUnderstand from '@/components/lesson/LessonUnderstand.vue'
import ProseBlocks from '@/components/lesson/ProseBlocks.vue'
import RichText from '@/components/lesson/RichText.vue'
import { DEFAULT_PHASE, PHASE_IDS, findPhase, lessonPhases, nextPhase, partsOf } from '@/components/lesson/sections'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { lessonLocation } from '@/router/locations'
import { PHASES } from '@/utils/progress'
import { brokenLinks, routerAt } from './helpers'
import { fixtureLesson } from './fixtures/lesson'

vi.mock('@/content/curriculum', async () => ({ ...(await import('./fixtures/curriculum')) }))
// The workspace (editor and runner) has tests of its own; here it only has to be opened.
vi.mock('@/components/playground/ExerciseWorkspace.vue', () => ({
  __esModule: true,
  default: { name: 'ExerciseWorkspace', props: ['exercise', 'lessonId', 'title'], template: '<div class="workspace-stub"></div>' },
}))

enableAutoUnmount(afterEach)
afterEach(() => {
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

const clean = (text) => text.replace(/\s+/g, ' ').trim()
const sectionsOf = (phase) => findPhase(phase).sections

async function mountWith(component, props) {
  const router = await routerAt('/')
  const wrapper = mount(component, { props, attachTo: document.body, global: { plugins: [createPinia(), router] } })
  // Figures and visualizers are fetched on demand.
  await vi.dynamicImportSettled()
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
  return { wrapper, router }
}

describe('the phases of a lesson', () => {
  it('are Learn, Experiment and Understand, in that order', () => {
    expect(PHASE_IDS).toEqual(['learn', 'experiment', 'understand'])
    expect(lessonPhases.map((phase) => phase.title)).toEqual(['Learn', 'Experiment', 'Understand'])
    expect(DEFAULT_PHASE).toBe('learn')
  })

  // The phases are named in three places: the page, the saved progress and the routes. They must agree.
  it('are the same phases that progress can be saved for', () => {
    expect(PHASE_IDS).toEqual(PHASES)
  })

  it('each have an address that leads back to that phase', async () => {
    const router = await routerAt('/')

    for (const phase of PHASE_IDS) {
      const resolved = router.resolve(lessonLocation('arrays-intro', phase))
      const matched = resolved.matched.at(-1)

      expect(resolved.name, phase).toBe('lesson')
      expect(matched.props.default(resolved), phase).toEqual({ lessonId: 'arrays-intro', phase })
    }
  })

  it('each say in a sentence what the phase is for', () => {
    for (const phase of lessonPhases) expect(phase.summary).toMatch(/^[A-Z].{30,}\.$/)
  })

  it('between them hold all nineteen parts of a lesson, and the new-words panel', () => {
    const ids = lessonPhases.flatMap((phase) => phase.sections.map((section) => section.id))

    expect(ids).toHaveLength(20)
    expect(new Set(ids).size).toBe(20)
    // The three parts that step 5 could not show are here now.
    expect(sectionsOf('learn').map((section) => section.id)).toContain('watch-it-run')
    expect(sectionsOf('experiment').map((section) => section.id)).toEqual(['try-it'])
    expect(sectionsOf('understand').map((section) => section.id)[0]).toBe('quiz')
  })

  it('know which phase comes next', () => {
    expect(nextPhase('learn').id).toBe('experiment')
    expect(nextPhase('experiment').id).toBe('understand')
    expect(nextPhase('understand')).toBeNull()
  })

  it('number the sections of a phase from 01', () => {
    const parts = partsOf('understand')

    expect(parts.quiz).toEqual({ id: 'quiz', title: 'Quiz', number: '01' })
    expect(parts.related.number).toBe('04')
  })

  it('cannot be changed by the code that reads them', () => {
    expect(Object.isFrozen(lessonPhases)).toBe(true)
    expect(Object.isFrozen(lessonPhases[0].sections)).toBe(true)
  })
})

describe('LessonPart', () => {
  const part = { id: 'why', title: 'Why it exists', number: '03' }

  it('is a section with its id, its number and its heading', () => {
    const wrapper = mount(LessonPart, { props: { part }, slots: { default: '<p>Body text.</p>' }, global: { plugins: [createPinia()] } })

    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.attributes('id')).toBe('why')
    expect(wrapper.find('h2').text()).toBe('Why it exists')
    expect(wrapper.find('.part-number').text()).toBe('03')
    expect(wrapper.find('.part-number').attributes('aria-hidden')).toBe('true')
    expect(wrapper.text()).toContain('Body text.')
  })

  it('shows a lead under the heading when it is given one, and nothing when it is not', () => {
    const withLead = mount(LessonPart, { props: { part, lead: 'What this section is for.' }, global: { plugins: [createPinia()] } })
    const without = mount(LessonPart, { props: { part }, global: { plugins: [createPinia()] } })

    expect(withLead.find('.part-lead').text()).toBe('What this section is for.')
    expect(without.find('.part-lead').exists()).toBe(false)
  })
})

describe('RichText', () => {
  // RichText renders straight into whatever holds it, so it is tested inside a paragraph.
  const inParagraph = (text) =>
    mount({ components: { RichText }, data: () => ({ text }), template: '<p><RichText :text="text" /></p>' })

  it('renders bold and code markings as elements, and the rest as text', () => {
    const wrapper = inParagraph('A **loop** uses `while`.')

    expect(wrapper.find('strong').text()).toBe('loop')
    expect(wrapper.find('code').text()).toBe('while')
    expect(wrapper.element.textContent).toBe('A loop uses while.')
  })

  it('keeps every space between the pieces', () => {
    expect(inParagraph('`a` and **b** and `c`').element.textContent).toBe('a and b and c')
    expect(inParagraph('**Bold**, then text.').element.textContent).toBe('Bold, then text.')
  })

  it('shows markup in lesson text as text, never as elements', () => {
    const wrapper = inParagraph('<img src=x onerror=alert(1)> and `<script>`')

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('script').exists()).toBe(false)
    expect(wrapper.text()).toContain('<img src=x onerror=alert(1)>')
    expect(wrapper.find('code').text()).toBe('<script>')
  })
})

describe('ProseBlocks', () => {
  it('renders a paragraph, a list, code with its caption, a callout, a table and a figure', async () => {
    const { wrapper } = await mountWith(ProseBlocks, { blocks: [...fixtureLesson.analogy, ...fixtureLesson.beginner] })

    expect(wrapper.findAll('p.block-text').length).toBeGreaterThan(3)
    expect(wrapper.findAll('ul.block-list li')).toHaveLength(3)
    expect(wrapper.find('.block-code .code-block').exists()).toBe(true)
    expect(wrapper.find('.block-code .block-caption').text()).toBe('Prints 7.')
    expect(wrapper.find('.callout').text()).toContain('Counting from zero')
    expect(wrapper.find('figure.lesson-figure svg').attributes('role')).toBe('img')
  })

  it('numbers an ordered list and bullets an unordered one', () => {
    const wrapper = mount(ProseBlocks, {
      props: {
        blocks: [
          { type: 'list', ordered: true, items: ['First step here.', 'Second step here.'] },
          { type: 'list', items: ['One point here.', 'Another point here.'] },
        ],
      },
    })

    expect(wrapper.findAll('ol li')).toHaveLength(2)
    expect(wrapper.findAll('ul li')).toHaveLength(2)
  })

  it('draws a table with column headings, a caption and a region a keyboard can scroll', async () => {
    const { wrapper } = await mountWith(ProseBlocks, { blocks: fixtureLesson.beginner })
    const region = wrapper.find('.scroll-x')

    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('role')).toBe('region')
    expect(region.attributes('aria-label')).toBe('The array scores, place by place')
    expect(region.find('caption').text()).toBe('The array scores, place by place')
    expect(region.findAll('thead th').map((cell) => [cell.text(), cell.attributes('scope')])).toEqual([
      ['Index', 'col'],
      ['Value', 'col'],
    ])
    expect(region.findAll('tbody tr').map((row) => row.findAll('td').map((cell) => cell.text()))).toEqual([
      ['0', '7'],
      ['1', '3'],
      ['2', '9'],
    ])
  })

  it('shows code exactly as written', () => {
    const wrapper = mount(ProseBlocks, { props: { blocks: [fixtureLesson.beginner[1]] } })

    expect(wrapper.find('.code-pre').text()).toContain('const scores = [7, 3, 9]')
    expect(wrapper.find('.code-pre').text()).toContain('console.log(scores[0])')
  })
})

describe('LessonFigure', () => {
  it('draws the figure with its caption', async () => {
    const { wrapper } = await mountWith(LessonFigure, { figure: 'labelled-boxes', caption: 'Boxes with `let` labels.' })

    expect(wrapper.find('svg.figure').attributes('aria-label').length).toBeGreaterThan(80)
    expect(wrapper.find('figcaption').text()).toBe('Boxes with let labels.')
    expect(wrapper.find('figcaption code').text()).toBe('let')
  })

  it('draws nothing at all for a figure that does not exist', async () => {
    const { wrapper } = await mountWith(LessonFigure, { figure: 'no-such-figure', caption: 'Nothing to see.' })

    expect(wrapper.find('figure').exists()).toBe(false)
    expect(wrapper.text()).toBe('')
  })
})

describe('CodeWalkthrough', () => {
  const marked = (wrapper) => wrapper.findAll('.code-line.is-marked .code-number').map((number) => number.text())
  const steps = (wrapper) => wrapper.findAll('button.walk-step')

  it('shows the code, the steps beside it and what the code prints', () => {
    const wrapper = mount(CodeWalkthrough, { props: { walkthrough: fixtureLesson.walkthrough } })

    expect(wrapper.find('.walk-intro').text()).toBe(fixtureLesson.walkthrough.intro)
    expect(wrapper.find('.code-pre').text()).toContain('scores[1] = 5')
    expect(steps(wrapper)).toHaveLength(3)
    expect(wrapper.find('.walk-output-text').text()).toBe('3\n5')
  })

  it('says which lines each step is about', () => {
    const wrapper = mount(CodeWalkthrough, { props: { walkthrough: fixtureLesson.walkthrough } })

    expect(steps(wrapper).map((step) => step.find('.walk-where').text())).toEqual(['Line 1', 'Line 2', 'Lines 4 to 5'])
    expect(clean(steps(wrapper)[2].text())).toBe('Lines 4 to 5 Replace the value at index 1 with 5, then print it again: 5.')
  })

  it('starts on the first step, with its line marked in the code', () => {
    const wrapper = mount(CodeWalkthrough, { props: { walkthrough: fixtureLesson.walkthrough } })

    expect(steps(wrapper).map((step) => step.attributes('aria-pressed'))).toEqual(['true', 'false', 'false'])
    expect(marked(wrapper)).toEqual(['1'])
  })

  it('marks the lines of whichever step is picked', async () => {
    const wrapper = mount(CodeWalkthrough, { props: { walkthrough: fixtureLesson.walkthrough } })

    await steps(wrapper)[2].trigger('click')

    expect(steps(wrapper).map((step) => step.attributes('aria-pressed'))).toEqual(['false', 'false', 'true'])
    expect(marked(wrapper)).toEqual(['4', '5'])

    await steps(wrapper)[1].trigger('click')
    expect(marked(wrapper)).toEqual(['2'])
  })

  it('uses real buttons, so the steps work from the keyboard', () => {
    const wrapper = mount(CodeWalkthrough, { props: { walkthrough: fixtureLesson.walkthrough } })

    for (const step of steps(wrapper)) expect(step.attributes('type')).toBe('button')
  })

  it('goes back to the first step when it is given another walkthrough', async () => {
    const wrapper = mount(CodeWalkthrough, { props: { walkthrough: fixtureLesson.walkthrough } })
    await steps(wrapper)[2].trigger('click')

    await wrapper.setProps({ walkthrough: { ...fixtureLesson.walkthrough, steps: fixtureLesson.walkthrough.steps.slice(0, 2) } })

    expect(steps(wrapper).map((step) => step.attributes('aria-pressed'))).toEqual(['true', 'false'])
  })

  it('shows no output box for code that prints nothing', () => {
    const { output, ...silent } = fixtureLesson.walkthrough
    const wrapper = mount(CodeWalkthrough, { props: { walkthrough: silent } })

    expect(wrapper.find('.walk-output').exists()).toBe(false)
  })
})

describe('InterviewQuestion', () => {
  const [concept, coding] = fixtureLesson.interview

  it('shows the question, what kind it is and its level', async () => {
    const wrapper = mount(InterviewQuestion, { props: { question: concept, number: 1 }, global: { plugins: [await routerAt('/')] } })

    expect(clean(wrapper.find('h3').text())).toBe('Why does reading scores[2] take the same time as reading scores[0]?')
    expect(wrapper.findAll('.question-tags .tag').map((tag) => tag.text())).toEqual(['Explain an idea', 'beginner'])
  })

  it('keeps the hints and the model answer closed until they are asked for', async () => {
    const wrapper = mount(InterviewQuestion, { props: { question: concept, number: 1 }, global: { plugins: [await routerAt('/')] } })
    const boxes = wrapper.findAll('details')

    expect(boxes.map((box) => box.find('summary').text())).toEqual(['Show hints', 'Show the model answer'])
    for (const box of boxes) expect(box.element.open).toBe(false)
  })

  it('gives the full model answer: what is expected, the approach, the steps, why it works and what comes next', async () => {
    const wrapper = mount(InterviewQuestion, { props: { question: coding, number: 2 }, global: { plugins: [await routerAt('/')] } })
    const answer = wrapper.find('.answer')

    expect(answer.findAll('h4').map((heading) => heading.text())).toEqual([
      'What the interviewer is looking for',
      'How to approach it',
      'Step by step',
      'Why it works',
      'What it costs',
      'Other ways to do it',
      'What they may ask next',
    ])
    expect(answer.text()).toContain(coding.expects)
    expect(answer.findAll('ol li')).toHaveLength(coding.steps.length)
    expect(answer.find('.code-pre').text()).toContain('scores[scores.length - 1]')
    expect(answer.findAll('.answer-cost dt').map((term) => term.text())).toEqual(['Time', 'Space'])
    expect(answer.findAll('.answer-cost dd').map((cost) => cost.text())).toEqual(['One step.', 'Nothing extra.'])
  })

  it('leaves out the parts a question does not have', async () => {
    const wrapper = mount(InterviewQuestion, { props: { question: concept, number: 1 }, global: { plugins: [await routerAt('/')] } })
    const headings = wrapper.findAll('.answer h4').map((heading) => heading.text())

    expect(headings).not.toContain('What it costs')
    expect(headings).not.toContain('Other ways to do it')
    expect(wrapper.find('.answer .code-block').exists()).toBe(false)
  })

  it('links to the question in interview practice', async () => {
    const wrapper = mount(InterviewQuestion, { props: { question: concept, number: 1 }, global: { plugins: [await routerAt('/')] } })
    expect(wrapper.find('.question-practice a').attributes('href')).toBe(`/interview/${concept.id}`)
  })

  it('shows the code a question is about, outside the answer', async () => {
    const question = { ...concept, type: 'output', snippet: { javascript: 'console.log(1 + 1)\n' } }
    const wrapper = mount(InterviewQuestion, { props: { question, number: 1 }, global: { plugins: [await routerAt('/')] } })
    const snippet = wrapper.find('.question > .code-block')

    expect(snippet.text()).toContain('console.log(1 + 1)')
    expect(wrapper.find('.question-tags .tag').text()).toBe('Predict the output')
  })
})

describe('ExerciseCard', () => {
  const [functionExercise, programExercise, paperExercise] = fixtureLesson.exercises

  /** An exercise card, with the store and the router it needs. */
  async function mountCard(props) {
    const router = await routerAt('/')
    return mount(ExerciseCard, { props, global: { plugins: [createPinia(), router] } })
  }

  it('shows the title, the kind, the task, the examples and the rules', async () => {
    const wrapper = await mountCard({ exercise: functionExercise, number: 1 })

    expect(wrapper.find('.card-label').text()).toBe('Exercise 1')
    expect(wrapper.find('h3').text()).toBe('The first value')
    expect(wrapper.findAll('.exercise-tags .tag').map((tag) => tag.text())).toEqual(['Write a function', 'beginner'])
    expect(clean(wrapper.find('.blocks').text())).toBe('Write a function named firstOf that returns the first value of an array.')
    expect(wrapper.findAll('.exercise-examples tbody td').map((cell) => clean(cell.text()))).toEqual([
      'firstOf([7, 3, 9])',
      '7 The first value is at index 0.',
    ])
    expect(wrapper.find('.exercise-list').text()).toContain('The array has at least one value.')
  })

  it('shows the code to start from', async () => {
    const wrapper = await mountCard({ exercise: functionExercise, number: 1 })

    expect(wrapper.find('.exercise-open .code-block .code-caption').text()).toBe('Start from this')
    expect(wrapper.find('.exercise-open .code-block .code-pre').text()).toContain('return values[1]')
  })

  it('offers to write and run the code on the page, or in the playground', async () => {
    for (const exercise of [functionExercise, programExercise]) {
      const wrapper = await mountCard({ exercise, number: 1, lessonId: fixtureLesson.id })
      const link = wrapper.find('.exercise-actions a')

      expect(wrapper.find('.exercise-actions button').text()).toBe('Write and run your code here')
      expect(link.text()).toBe('Open it in the playground')
      expect(link.attributes('href')).toBe(`/playground/${exercise.id}`)
      expect(wrapper.text()).not.toContain('Being built')
    }
  })

  it('opens the editor in place when asked, for the lesson it belongs to', async () => {
    const wrapper = await mountCard({ exercise: programExercise, number: 2, lessonId: fixtureLesson.id })

    await wrapper.find('.exercise-actions button').trigger('click')
    await vi.dynamicImportSettled()
    await flushPromises()

    const workspace = wrapper.findComponent({ name: 'ExerciseWorkspace' })
    expect(workspace.exists()).toBe(true)
    expect(workspace.props()).toMatchObject({ exercise: programExercise, lessonId: fixtureLesson.id, title: programExercise.title })
    expect(wrapper.find('.exercise-actions').exists()).toBe(false)
  })

  it('marks an exercise the learner has solved', async () => {
    const wrapper = await mountCard({ exercise: functionExercise, number: 1, lessonId: fixtureLesson.id })
    expect(wrapper.text()).not.toContain('Solved')

    expect(useProgressStore().completeExercise(fixtureLesson.id, functionExercise.id)).toBe(true)
    await flushPromises()
    expect(wrapper.findAll('.exercise-tags .tag').map((tag) => tag.text())).toContain('Solved')
  })

  it('does not offer to run an exercise done on paper', async () => {
    const wrapper = await mountCard({ exercise: paperExercise, number: 3, lessonId: fixtureLesson.id })

    expect(wrapper.find('.exercise-actions').exists()).toBe(false)
    expect(wrapper.find('.exercise > .code-block').exists()).toBe(false)
    expect(wrapper.find('.exercise-tags .tag').text()).toBe('On paper')
  })

  it('keeps the hints and the solution closed until they are asked for', async () => {
    const wrapper = await mountCard({ exercise: functionExercise, number: 1 })
    const boxes = wrapper.findAll('details')

    expect(boxes.map((box) => box.find('summary').text())).toEqual(['Show hints', 'Show the solution'])
    for (const box of boxes) expect(box.element.open).toBe(false)
  })

  it('gives each solution with its code or steps, its explanation and its cost', async () => {
    const coded = await mountCard({ exercise: functionExercise, number: 1 })
    const paper = await mountCard({ exercise: paperExercise, number: 3 })

    expect(coded.find('.solution .code-pre').text()).toContain('return values[0]')
    expect(coded.find('.solution-why').text()).toBe(functionExercise.solutions[0].explanation)
    expect(coded.findAll('.solution-cost dt').map((term) => term.text())).toEqual(['Time', 'Space'])
    expect(coded.findAll('.solution-cost dd').map((cost) => cost.text())).toEqual(['One step.', 'Nothing extra.'])
    expect(paper.findAll('.solution ol li')).toHaveLength(4)
    expect(paper.find('.solution .code-block').exists()).toBe(false)
  })

  it('says how many solutions there are when there is more than one', async () => {
    const exercise = { ...functionExercise, solutions: [...functionExercise.solutions, ...functionExercise.solutions] }
    const wrapper = await mountCard({ exercise, number: 1 })

    expect(wrapper.findAll('summary')[1].text()).toBe('Show the 2 solutions')
    expect(wrapper.findAll('.solution')).toHaveLength(2)
  })

  it('leaves out the examples table when there are no examples', async () => {
    const wrapper = await mountCard({ exercise: paperExercise, number: 3 })

    expect(wrapper.find('.exercise-examples').exists()).toBe(false)
  })
})

/** Checks shared by all three phases: sections in order, none empty, headings in order, ids unique. */
function describesAPhase(name, component, phase) {
  const headings = (wrapper) => wrapper.findAll('section.part > .part-head h2').map((heading) => heading.text())

  describe(`${name}: as a phase`, () => {
    it('renders its sections in order, each with its heading and its number', async () => {
      const { wrapper } = await mountWith(component, { lesson: fixtureLesson })

      expect(wrapper.findAll('section.part').map((section) => section.attributes('id'))).toEqual(
        sectionsOf(phase).map((section) => section.id),
      )
      expect(headings(wrapper)).toEqual(sectionsOf(phase).map((section) => section.title))
      expect(wrapper.findAll('.part-number').map((number) => number.text())).toEqual(
        sectionsOf(phase).map((section, index) => String(index + 1).padStart(2, '0')),
      )
    })

    it('never leaves a section empty, and shows nothing as a placeholder', async () => {
      const { wrapper } = await mountWith(component, { lesson: fixtureLesson })

      for (const section of wrapper.findAll('section.part')) {
        const body = clean(section.text()).replace(clean(section.find('.part-head').text()), '')
        expect(body.length, section.attributes('id')).toBeGreaterThan(30)
      }
      expect(wrapper.text()).not.toMatch(/coming soon|placeholder|to be added/i)
    })

    it('never skips a heading level, and never repeats an id', async () => {
      const { wrapper } = await mountWith(component, { lesson: fixtureLesson })
      const levels = wrapper.findAll('h2, h3, h4, h5, h6').map((heading) => Number(heading.element.tagName[1]))
      const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

      expect(levels[0]).toBe(2)
      levels.forEach((level, index) => {
        if (index > 0) expect(level - levels[index - 1], `heading ${index + 1}`).toBeLessThanOrEqual(1)
      })
      expect(new Set(ids).size).toBe(ids.length)
    })

    it('links only to pages that exist', async () => {
      const { wrapper, router } = await mountWith(component, { lesson: fixtureLesson })

      expect(brokenLinks(wrapper, router)).toEqual([])
    })
  })
}

describesAPhase('LessonLearn', LessonLearn, 'learn')
describesAPhase('LessonExperiment', LessonExperiment, 'experiment')
describesAPhase('LessonUnderstand', LessonUnderstand, 'understand')

describe('LessonLearn', () => {
  it('lists the new words with their meanings', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })
    const words = wrapper.findAll('#new-words .word')

    expect(words.map((word) => [word.find('dt').text(), word.find('dd').text()])).toEqual(
      fixtureLesson.terms.map((entry) => [entry.term, entry.meaning]),
    )
  })

  it('sets the everyday picture apart as a card', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })
    const card = wrapper.find('#everyday-picture .card')

    expect(card.find('.card-label').text()).toBe('Think of it like this')
    expect(card.text()).toContain('Think of a row of lockers')
  })

  it('draws the illustration with its description and caption', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })
    const figure = wrapper.find('#picture figure')

    expect(figure.find('svg').attributes('role')).toBe('img')
    expect(figure.find('figcaption').text()).toBe('Each value sits in its own numbered place.')
  })

  it('runs the animated demonstration on the input the lesson gives, with no way to change it', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })
    const demo = wrapper.find('#watch-it-run')

    expect(demo.find('.part-lead').text()).toBe(fixtureLesson.demo.intro)
    expect(demo.find('.viz').attributes('aria-label')).toBe('A loop adding up a list')
    expect(demo.find('.viz .code-pre').text()).toContain('const prices = [7, 3, 9]')
    expect(demo.findAll('.viz .cell-box').map((cell) => cell.text())).toEqual(['7', '3', '9'])
    // The input belongs to the lesson here. Changing it is what the Experiment phase is for.
    expect(demo.find('form').exists()).toBe(false)
    expect(demo.findAll('input[type="text"]')).toHaveLength(0)
  })

  it('explains time and space in plain words, with the three cases', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })
    const rows = wrapper.findAll('#time table tr').map((row) => [row.find('th').text(), row.find('td').text()])

    expect(wrapper.find('#time .part-lead').text()).toContain('time complexity')
    expect(wrapper.find('#space .part-lead').text()).toContain('space complexity')
    expect(wrapper.find('#time .cost-summary').text()).toBe(fixtureLesson.complexity.time.summary)
    expect(rows).toEqual([
      ['Best case', fixtureLesson.complexity.time.best],
      ['Typical case', fixtureLesson.complexity.time.average],
      ['Worst case', fixtureLesson.complexity.time.worst],
    ])
    expect(wrapper.findAll('#time table th').every((cell) => cell.attributes('scope') === 'row')).toBe(true)
    expect(wrapper.find('#space .cost-summary').text()).toBe(fixtureLesson.complexity.space.summary)
  })

  it('lists good points and bad points side by side', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })
    const sides = wrapper.findAll('#good-and-bad .side')

    expect(sides.map((side) => side.find('h3').text())).toEqual(['Good points', 'Bad points'])
    expect(sides[0].findAll('li')).toHaveLength(fixtureLesson.prosCons.pros.length)
    expect(sides[1].findAll('li')).toHaveLength(fixtureLesson.prosCons.cons.length)
  })

  it('shows each mistake with what goes wrong and what works', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })
    const [first, second] = wrapper.findAll('#mistakes .callout')

    expect(first.find('.callout-title').text()).toBe('Counting from one')
    expect(first.findAll('.code-caption').map((caption) => caption.text())).toEqual(['Goes wrong', 'Works'])
    expect(second.find('.callout-title').text()).toBe('Reading past the end')
    expect(second.find('.mistake-code').exists()).toBe(false)
  })

  it('shows where the idea is used, and ends with the points to remember', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })

    expect(wrapper.findAll('#uses .use h3').map((title) => title.text())).toEqual(['A playlist', 'A leaderboard'])
    expect(wrapper.findAll('#summary li').map((point) => point.text())).toEqual(fixtureLesson.takeaways)
    expect(wrapper.findAll('section.part').at(-1).attributes('id')).toBe('summary')
  })

  it('holds no quiz, no interview questions and no exercises: those belong to Understand', async () => {
    const { wrapper } = await mountWith(LessonLearn, { lesson: fixtureLesson })

    expect(wrapper.find('.quiz').exists()).toBe(false)
    expect(wrapper.find('.question').exists()).toBe(false)
    expect(wrapper.find('.exercise').exists()).toBe(false)
  })
})

describe('LessonExperiment', () => {
  it('puts the input in the learner hands: a box to type in, ready-made inputs and a random one', async () => {
    const { wrapper } = await mountWith(LessonExperiment, { lesson: fixtureLesson })
    const editor = wrapper.find('form.editor')

    expect(wrapper.find('.part-lead').text()).toBe(fixtureLesson.experiment.intro)
    expect(editor.find('label').text()).toBe('Prices')
    expect(editor.find('input').element.value).toBe('3, 5, 2')
    expect(editor.findAll('button').map((button) => button.text())).toEqual([
      'The example',
      'An empty basket',
      'One item',
      'Six items',
      'Free items',
      'Surprise me',
    ])
  })

  it('runs the real code again when the input changes', async () => {
    const { wrapper } = await mountWith(LessonExperiment, { lesson: fixtureLesson })

    await wrapper.find('form.editor input').setValue('10, 20')
    await flushPromises()

    expect(wrapper.find('.viz .code-pre').text()).toContain('const prices = [10, 20]')
    expect(wrapper.findAll('.viz .cell-box').map((cell) => cell.text())).toEqual(['10', '20'])
  })

  it('lists the things worth trying', async () => {
    const { wrapper } = await mountWith(LessonExperiment, { lesson: fixtureLesson })
    const tasks = wrapper.find('.tasks')

    expect(tasks.find('h3').text()).toBe('Things to try')
    expect(tasks.findAll('ol li').map((task) => task.text())).toEqual(fixtureLesson.experiment.tasks)
  })

  it('says when the learner has followed a run to its last step', async () => {
    const { wrapper } = await mountWith(LessonExperiment, { lesson: fixtureLesson })
    expect(wrapper.emitted('finished')).toBeUndefined()

    wrapper.find('.viz').element.focus()
    await wrapper.find('.viz').trigger('keydown', { key: 'End' })

    expect(wrapper.emitted('finished')).toHaveLength(1)
  })
})

describe('LessonUnderstand', () => {
  it('starts with the quiz, and says how it is marked', async () => {
    const { wrapper } = await mountWith(LessonUnderstand, { lesson: fixtureLesson })
    const quiz = wrapper.find('#quiz')

    expect(clean(quiz.find('.part-lead').text())).toContain('5 questions on this lesson.')
    expect(clean(quiz.find('.part-lead').text())).toContain('Getting 70% or more is a pass, and a pass marks the lesson as finished.')
    expect(quiz.find('.quiz-count').text()).toBe('Question 1 of 5')
  })

  it('explains what an interview is before the questions, and shows every question and exercise', async () => {
    const { wrapper } = await mountWith(LessonUnderstand, { lesson: fixtureLesson })

    expect(wrapper.find('#interview .part-lead').text()).toContain('you answer questions while someone listens')
    expect(wrapper.findAll('#interview .question')).toHaveLength(fixtureLesson.interview.length)
    expect(wrapper.findAll('#practice .exercise')).toHaveLength(fixtureLesson.exercises.length)
    expect(wrapper.findAll('#practice .card-label').map((label) => label.text())).toEqual(['Exercise 1', 'Exercise 2', 'Exercise 3'])
  })

  it('links a related lesson to its page, and a related topic to its place on the curriculum map', async () => {
    const { wrapper } = await mountWith(LessonUnderstand, { lesson: fixtureLesson })
    const [lesson, topic] = wrapper.findAll('#related .related-item')

    expect(lesson.find('.label').text()).toBe('Lesson')
    expect(lesson.find('a').text()).toBe('Reading and changing items')
    expect(lesson.find('a').attributes('href')).toBe('/learn/array-reading')
    expect(lesson.find('.related-why').text()).toBe('Reading and changing the values of an array.')

    expect(topic.find('.label').text()).toBe('Topic')
    expect(topic.find('a').text()).toBe('Searching')
    expect(topic.find('a').attributes('href')).toBe('/learn#topic-searching')
  })

  it('marks a related topic that has no lessons yet, and not one that has', async () => {
    const lesson = { ...fixtureLesson, related: [...fixtureLesson.related, { module: 'strings', why: 'Text, stored as a row of characters.' }] }
    const { wrapper } = await mountWith(LessonUnderstand, { lesson })
    const tags = wrapper.findAll('#related .related-item').map((item) => item.find('.tag').exists())

    expect(tags).toEqual([false, true, false])
    expect(wrapper.findAll('#related .related-item')[1].find('.tag').text()).toBe('Not built yet')
  })
})
