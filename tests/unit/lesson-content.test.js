// The lesson components, drawn from the complete stand-in lesson. Nothing here
// depends on which real lessons exist.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CodeWalkthrough from '@/components/lesson/CodeWalkthrough.vue'
import ExerciseCard from '@/components/lesson/ExerciseCard.vue'
import InterviewQuestion from '@/components/lesson/InterviewQuestion.vue'
import LessonContent from '@/components/lesson/LessonContent.vue'
import LessonFigure from '@/components/lesson/LessonFigure.vue'
import ProseBlocks from '@/components/lesson/ProseBlocks.vue'
import RichText from '@/components/lesson/RichText.vue'
import { lessonSections } from '@/components/lesson/sections'
import { brokenLinks, routerAt } from './helpers'
import { fixtureLesson } from './fixtures/lesson'

vi.mock('@/content/curriculum', async () => ({ ...(await import('./fixtures/curriculum')) }))

enableAutoUnmount(afterEach)

const clean = (text) => text.replace(/\s+/g, ' ').trim()

async function mountWith(component, props) {
  const router = await routerAt('/')
  const wrapper = mount(component, { props, attachTo: document.body, global: { plugins: [router] } })
  // Figures are fetched on demand.
  await vi.dynamicImportSettled()
  await flushPromises()
  return { wrapper, router }
}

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

  it('shows the question, what kind it is and its level', () => {
    const wrapper = mount(InterviewQuestion, { props: { question: concept, number: 1 } })

    expect(clean(wrapper.find('h3').text())).toBe('Why does reading scores[2] take the same time as reading scores[0]?')
    expect(wrapper.findAll('.question-tags .tag').map((tag) => tag.text())).toEqual(['Explain an idea', 'beginner'])
  })

  it('keeps the hints and the model answer closed until they are asked for', () => {
    const wrapper = mount(InterviewQuestion, { props: { question: concept, number: 1 } })
    const boxes = wrapper.findAll('details')

    expect(boxes.map((box) => box.find('summary').text())).toEqual(['Show hints', 'Show the model answer'])
    for (const box of boxes) expect(box.element.open).toBe(false)
  })

  it('gives the full model answer: what is expected, the approach, the steps, why it works and what comes next', () => {
    const wrapper = mount(InterviewQuestion, { props: { question: coding, number: 2 } })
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

  it('leaves out the parts a question does not have', () => {
    const wrapper = mount(InterviewQuestion, { props: { question: concept, number: 1 } })
    const headings = wrapper.findAll('.answer h4').map((heading) => heading.text())

    expect(headings).not.toContain('What it costs')
    expect(headings).not.toContain('Other ways to do it')
    expect(wrapper.find('.answer .code-block').exists()).toBe(false)
  })

  it('shows the code a question is about, outside the answer', () => {
    const question = { ...concept, type: 'trace', snippet: { javascript: 'console.log(1 + 1)\n' } }
    const wrapper = mount(InterviewQuestion, { props: { question, number: 1 } })
    const snippet = wrapper.find('.question > .code-block')

    expect(snippet.text()).toContain('console.log(1 + 1)')
    expect(wrapper.find('.question-tags .tag').text()).toBe('Read the code')
  })
})

describe('ExerciseCard', () => {
  const [functionExercise, programExercise, paperExercise] = fixtureLesson.exercises

  it('shows the title, the kind, the task, the examples and the rules', () => {
    const wrapper = mount(ExerciseCard, { props: { exercise: functionExercise, number: 1 } })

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

  it('shows the code to start from', () => {
    const wrapper = mount(ExerciseCard, { props: { exercise: functionExercise, number: 1 } })

    expect(wrapper.find('.exercise > .code-block .code-caption').text()).toBe('Start from this')
    expect(wrapper.find('.exercise > .code-block .code-pre').text()).toContain('return values[1]')
  })

  it('says plainly that code cannot be run on the page yet, and offers no Run button', () => {
    const wrapper = mount(ExerciseCard, { props: { exercise: programExercise, number: 2 } })

    expect(clean(wrapper.find('.exercise-building').text())).toBe(
      'Being built You cannot run code on this page yet. Work it out on paper, then compare your answer with the solution below.',
    )
    expect(wrapper.findAll('button')).toHaveLength(0)
  })

  it('does not mention running code for an exercise done on paper', () => {
    const wrapper = mount(ExerciseCard, { props: { exercise: paperExercise, number: 3 } })

    expect(wrapper.find('.exercise-building').exists()).toBe(false)
    expect(wrapper.find('.exercise > .code-block').exists()).toBe(false)
    expect(wrapper.find('.exercise-tags .tag').text()).toBe('On paper')
  })

  it('keeps the hints and the solution closed until they are asked for', () => {
    const wrapper = mount(ExerciseCard, { props: { exercise: functionExercise, number: 1 } })
    const boxes = wrapper.findAll('details')

    expect(boxes.map((box) => box.find('summary').text())).toEqual(['Show hints', 'Show the solution'])
    for (const box of boxes) expect(box.element.open).toBe(false)
  })

  it('gives each solution with its code or steps, its explanation and its cost', () => {
    const coded = mount(ExerciseCard, { props: { exercise: functionExercise, number: 1 } })
    const paper = mount(ExerciseCard, { props: { exercise: paperExercise, number: 3 } })

    expect(coded.find('.solution .code-pre').text()).toContain('return values[0]')
    expect(coded.find('.solution-why').text()).toBe(functionExercise.solutions[0].explanation)
    expect(coded.findAll('.solution-cost dt').map((term) => term.text())).toEqual(['Time', 'Space'])
    expect(coded.findAll('.solution-cost dd').map((cost) => cost.text())).toEqual(['One step.', 'Nothing extra.'])
    expect(paper.findAll('.solution ol li')).toHaveLength(4)
    expect(paper.find('.solution .code-block').exists()).toBe(false)
  })

  it('says how many solutions there are when there is more than one', () => {
    const exercise = { ...functionExercise, solutions: [...functionExercise.solutions, ...functionExercise.solutions] }
    const wrapper = mount(ExerciseCard, { props: { exercise, number: 1 } })

    expect(wrapper.findAll('summary')[1].text()).toBe('Show the 2 solutions')
    expect(wrapper.findAll('.solution')).toHaveLength(2)
  })

  it('leaves out the examples table when there are no examples', () => {
    const wrapper = mount(ExerciseCard, { props: { exercise: paperExercise, number: 3 } })

    expect(wrapper.find('.exercise-examples').exists()).toBe(false)
  })
})

describe('LessonContent', () => {
  const headings = (wrapper) => wrapper.findAll('section.part > .part-head h2').map((heading) => heading.text())

  it('renders every reading section, in the teaching order, each with its heading', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })

    expect(wrapper.findAll('section.part').map((section) => section.attributes('id'))).toEqual(
      lessonSections.map((section) => section.id),
    )
    expect(headings(wrapper)).toEqual(lessonSections.map((section) => section.title))
  })

  it('has the sixteen reading parts and the new-words panel, and nothing for what is not built', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const ids = lessonSections.map((section) => section.id)

    expect(ids).toHaveLength(17)
    for (const missing of ['demo', 'demonstration', 'experiment', 'quiz']) expect(ids).not.toContain(missing)
    expect(wrapper.text()).not.toMatch(/coming soon|placeholder|to be added/i)
  })

  it('never leaves a section empty', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })

    for (const section of wrapper.findAll('section.part')) {
      const body = clean(section.text()).replace(clean(section.find('.part-head').text()), '')
      expect(body.length, section.attributes('id')).toBeGreaterThan(30)
    }
  })

  it('never skips a heading level', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const levels = wrapper.findAll('h2, h3, h4, h5, h6').map((heading) => Number(heading.element.tagName[1]))

    expect(levels[0]).toBe(2)
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1], `heading ${index + 1}`).toBeLessThanOrEqual(1)
    })
  })

  it('lists the new words with their meanings', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const words = wrapper.findAll('#new-words .word')

    expect(words.map((word) => [word.find('dt').text(), word.find('dd').text()])).toEqual(
      fixtureLesson.terms.map((entry) => [entry.term, entry.meaning]),
    )
  })

  it('sets the everyday picture apart as a card', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const card = wrapper.find('#everyday-picture .card')

    expect(card.find('.card-label').text()).toBe('Think of it like this')
    expect(card.text()).toContain('Think of a row of lockers')
  })

  it('draws the illustration with its description and caption', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const figure = wrapper.find('#picture figure')

    expect(figure.find('svg').attributes('role')).toBe('img')
    expect(figure.find('figcaption').text()).toBe('Each value sits in its own numbered place.')
  })

  it('explains time and space in plain words, with the three cases', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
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
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const sides = wrapper.findAll('#good-and-bad .side')

    expect(sides.map((side) => side.find('h3').text())).toEqual(['Good points', 'Bad points'])
    expect(sides[0].findAll('li')).toHaveLength(fixtureLesson.prosCons.pros.length)
    expect(sides[1].findAll('li')).toHaveLength(fixtureLesson.prosCons.cons.length)
  })

  it('shows each mistake with what goes wrong and what works', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const [first, second] = wrapper.findAll('#mistakes .callout')

    expect(first.find('.callout-title').text()).toBe('Counting from one')
    expect(first.findAll('.code-caption').map((caption) => caption.text())).toEqual(['Goes wrong', 'Works'])
    expect(second.find('.callout-title').text()).toBe('Reading past the end')
    expect(second.find('.mistake-code').exists()).toBe(false)
  })

  it('shows where the idea is used', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })

    expect(wrapper.findAll('#uses .use h3').map((title) => title.text())).toEqual(['A playlist', 'A leaderboard'])
  })

  it('explains what an interview is before the questions, and shows every question and exercise', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })

    expect(wrapper.find('#interview .part-lead').text()).toContain('you answer questions while someone listens')
    expect(wrapper.findAll('#interview .question')).toHaveLength(fixtureLesson.interview.length)
    expect(wrapper.findAll('#practice .exercise')).toHaveLength(fixtureLesson.exercises.length)
    expect(wrapper.findAll('#practice .card-label').map((label) => label.text())).toEqual(['Exercise 1', 'Exercise 2', 'Exercise 3'])
  })

  it('ends with the points to remember', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })

    expect(wrapper.findAll('#summary li').map((point) => point.text())).toEqual(fixtureLesson.takeaways)
  })

  it('links a related lesson to its page, and a related topic to its place on the curriculum map', async () => {
    const { wrapper, router } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const [lesson, topic] = wrapper.findAll('#related .related-item')

    expect(lesson.find('.label').text()).toBe('Lesson')
    expect(lesson.find('a').text()).toBe('Reading and changing items')
    expect(lesson.find('a').attributes('href')).toBe('/learn/array-reading')
    expect(lesson.find('.related-why').text()).toBe('Reading and changing the values of an array.')

    expect(topic.find('.label').text()).toBe('Topic')
    expect(topic.find('a').text()).toBe('Searching')
    expect(topic.find('a').attributes('href')).toBe('/learn#topic-searching')
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('marks a related topic that has no lessons yet, and not one that has', async () => {
    const lesson = { ...fixtureLesson, related: [...fixtureLesson.related, { module: 'strings', why: 'Text, stored as a row of characters.' }] }
    const { wrapper } = await mountWith(LessonContent, { lesson })
    const tags = wrapper.findAll('#related .related-item').map((item) => item.find('.tag').exists())

    expect(tags).toEqual([false, true, false])
    expect(wrapper.findAll('#related .related-item')[1].find('.tag').text()).toBe('Not built yet')
  })

  it('never repeats an id', async () => {
    const { wrapper } = await mountWith(LessonContent, { lesson: fixtureLesson })
    const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

    expect(new Set(ids).size).toBe(ids.length)
  })
})
