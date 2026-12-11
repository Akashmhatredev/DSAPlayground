// Tests for the components that only display things:
// BaseCard, BaseTag, BaseCallout, BaseIcon, AnnotationNote, ProgressBar, EmptyState and RevealBox.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import AnnotationNote from '@/components/ui/AnnotationNote.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { calloutKinds } from '@/components/ui/callouts'
import { iconNames, icons } from '@/components/ui/icons'

enableAutoUnmount(afterEach)

describe('BaseCard', () => {
  it('renders its content in a div with the raised tone and a medium shadow by default', () => {
    const wrapper = mount(BaseCard, { slots: { default: '<p>Body</p>' } })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['card', 'card-raised', 'card-shadow-md']))
    expect(wrapper.text()).toBe('Body')
  })

  it('renders as the element it is asked to be', () => {
    const wrapper = mount(BaseCard, { props: { as: 'section' } })

    expect(wrapper.element.tagName).toBe('SECTION')
  })

  it.each(['raised', 'page', 'sunk', 'ink', 'accent', 'cobalt', 'highlight'])('renders the %s tone', (tone) => {
    const wrapper = mount(BaseCard, { props: { tone } })

    expect(wrapper.classes()).toContain(`card-${tone}`)
  })

  it.each(['none', 'sm', 'md', 'lg', 'accent', 'cobalt'])('renders the %s shadow', (shadow) => {
    const wrapper = mount(BaseCard, { props: { shadow } })

    expect(wrapper.classes()).toContain(`card-shadow-${shadow}`)
  })

  it('shows a label only when one is given', () => {
    expect(mount(BaseCard).find('.card-label').exists()).toBe(false)
    expect(mount(BaseCard, { props: { label: 'Fig. 01' } }).find('.card-label').text()).toBe('Fig. 01')
  })

  it('lets the label be replaced through a slot', () => {
    const wrapper = mount(BaseCard, { slots: { label: '<em>Custom</em>' } })

    expect(wrapper.find('.card-label em').text()).toBe('Custom')
  })
})

describe('BaseTag', () => {
  it('renders a span with the paper tone by default', () => {
    const wrapper = mount(BaseTag, { slots: { default: 'O(n)' } })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['tag', 'tag-paper']))
    expect(wrapper.text()).toBe('O(n)')
  })

  it.each(['paper', 'ink', 'accent', 'cobalt', 'success', 'warning', 'danger', 'info'])(
    'renders the %s tone',
    (tone) => {
      expect(mount(BaseTag, { props: { tone } }).classes()).toContain(`tag-${tone}`)
    },
  )

  it('renders as the element it is asked to be', () => {
    expect(mount(BaseTag, { props: { as: 'li' } }).element.tagName).toBe('LI')
  })
})

describe('BaseCallout', () => {
  it.each(Object.entries(calloutKinds))('the %s kind has its own class, title and icon', (kind, { title, icon }) => {
    const wrapper = mount(BaseCallout, { props: { kind }, slots: { default: '<p>Text</p>' } })

    expect(wrapper.classes()).toContain(`callout-${kind}`)
    expect(wrapper.find('.callout-title').text()).toBe(title)
    expect(wrapper.find('svg path').attributes('d')).toBe(icons[icon].d)
    expect(wrapper.find('.callout-content').text()).toBe('Text')
  })

  it('is a note by default', () => {
    expect(mount(BaseCallout).classes()).toContain('callout-note')
  })

  it('uses a custom title when one is given', () => {
    const wrapper = mount(BaseCallout, { props: { kind: 'analogy', title: 'Picture a library' } })

    expect(wrapper.find('.callout-title').text()).toBe('Picture a library')
  })

  it('is announced as a note named by its title', () => {
    const wrapper = mount(BaseCallout, { props: { kind: 'warning' } })
    const title = wrapper.find('.callout-title')

    expect(wrapper.attributes('role')).toBe('note')
    expect(title.attributes('id')).toBeTruthy()
    expect(wrapper.attributes('aria-labelledby')).toBe(title.attributes('id'))
  })

  it('gives each callout on a page its own title id', () => {
    const wrapper = mount({
      components: { BaseCallout },
      template: '<div><BaseCallout /><BaseCallout /></div>',
    })
    const [first, second] = wrapper.findAll('.callout-title').map((title) => title.attributes('id'))

    expect(first).not.toBe(second)
  })

  it('hides its icon from screen readers, because the title says the same thing', () => {
    expect(mount(BaseCallout).find('svg').attributes('aria-hidden')).toBe('true')
  })
})

describe('BaseIcon', () => {
  it('has a non-empty path for every icon, and every name is unique', () => {
    expect(new Set(iconNames).size).toBe(iconNames.length)
    for (const name of iconNames) expect(icons[name].d, name).toMatch(/^M/)
  })

  it.each(iconNames)('draws the %s icon', (name) => {
    const wrapper = mount(BaseIcon, { props: { name } })

    expect(wrapper.find('path').attributes('d')).toBe(icons[name].d)
    expect(wrapper.attributes('viewBox')).toBe('0 0 24 24')
  })

  it('is hidden from screen readers when it has no label', () => {
    const wrapper = mount(BaseIcon, { props: { name: 'play' } })

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
  })

  it('is announced as an image when it has a label', () => {
    const wrapper = mount(BaseIcon, { props: { name: 'play', label: 'Play' } })

    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Play')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
  })

  it('cannot take keyboard focus', () => {
    expect(mount(BaseIcon, { props: { name: 'play' } }).attributes('focusable')).toBe('false')
  })

  it.each(['sm', 'md', 'lg'])('renders the %s size', (size) => {
    expect(mount(BaseIcon, { props: { name: 'play', size } }).classes()).toContain(`icon-${size}`)
  })

  it('draws solid icons filled and outline icons stroked', () => {
    expect(mount(BaseIcon, { props: { name: 'play' } }).classes()).toContain('icon-filled')
    expect(mount(BaseIcon, { props: { name: 'close' } }).classes()).not.toContain('icon-filled')
  })

  it('rejects a name that is not in the icon set', () => {
    expect(BaseIcon.props.name.validator('play')).toBe(true)
    expect(BaseIcon.props.name.validator('no-such-icon')).toBe(false)
    expect(BaseIcon.props.name.validator('toString')).toBe(false)
  })
})

describe('AnnotationNote', () => {
  it('shows its note text', () => {
    const wrapper = mount(AnnotationNote, { slots: { default: 'start here' } })

    expect(wrapper.find('.annotation-text').text()).toBe('start here')
  })

  it('points left, in ink, leaning left, by default', () => {
    const wrapper = mount(AnnotationNote)

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['annotation-left', 'annotation-ink', 'annotation-tilt-left']),
    )
  })

  it.each(['left', 'right', 'up', 'down'])('draws an arrow pointing %s', (arrow) => {
    const wrapper = mount(AnnotationNote, { props: { arrow } })

    expect(wrapper.classes()).toContain(`annotation-${arrow}`)
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('draws no arrow when asked for none', () => {
    expect(mount(AnnotationNote, { props: { arrow: 'none' } }).find('svg').exists()).toBe(false)
  })

  it('hides the arrow from screen readers', () => {
    expect(mount(AnnotationNote).find('svg').attributes('aria-hidden')).toBe('true')
  })

  it.each(['ink', 'accent', 'cobalt'])('renders the %s tone', (tone) => {
    expect(mount(AnnotationNote, { props: { tone } }).classes()).toContain(`annotation-${tone}`)
  })
})

describe('ProgressBar', () => {
  const bar = (wrapper) => wrapper.find('[role="progressbar"]')

  it('reports its value, range and label to screen readers', () => {
    const wrapper = mount(ProgressBar, { props: { label: 'Arrays', value: 3, max: 12 } })
    const label = wrapper.find('.progress-head .label')

    expect(bar(wrapper).attributes('aria-valuemin')).toBe('0')
    expect(bar(wrapper).attributes('aria-valuemax')).toBe('12')
    expect(bar(wrapper).attributes('aria-valuenow')).toBe('3')
    expect(label.text()).toBe('Arrays')
    expect(bar(wrapper).attributes('aria-labelledby')).toBe(label.attributes('id'))
  })

  it('shows the value as a percentage by default', () => {
    const wrapper = mount(ProgressBar, { props: { label: 'Arrays', value: 3, max: 12 } })

    expect(wrapper.find('.progress-value').text()).toBe('25%')
    expect(bar(wrapper).attributes('aria-valuetext')).toBe('25%')
    expect(wrapper.find('.progress-fill').attributes('style')).toContain('25%')
  })

  it('counts out of 100 when no maximum is given', () => {
    const wrapper = mount(ProgressBar, { props: { label: 'Done', value: 40 } })

    expect(wrapper.find('.progress-value').text()).toBe('40%')
  })

  it('shows the value in words when given them', () => {
    const wrapper = mount(ProgressBar, {
      props: { label: 'Arrays', value: 3, max: 12, valueText: '3 of 12 lessons' },
    })

    expect(wrapper.find('.progress-value').text()).toBe('3 of 12 lessons')
    expect(bar(wrapper).attributes('aria-valuetext')).toBe('3 of 12 lessons')
  })

  it('does not read the visible value out twice', () => {
    const wrapper = mount(ProgressBar, { props: { label: 'Arrays', value: 3, max: 12 } })

    expect(wrapper.find('.progress-value').attributes('aria-hidden')).toBe('true')
  })

  it.each([
    [-5, '0', '0%'],
    [0, '0', '0%'],
    [12, '12', '100%'],
    [99, '12', '100%'],
  ])('clamps a value of %s to the range', (value, now, text) => {
    const wrapper = mount(ProgressBar, { props: { label: 'Arrays', value, max: 12 } })

    expect(bar(wrapper).attributes('aria-valuenow')).toBe(now)
    expect(wrapper.find('.progress-value').text()).toBe(text)
  })

  it('does not divide by zero when the maximum is 0', () => {
    const wrapper = mount(ProgressBar, { props: { label: 'Nothing yet', value: 0, max: 0 } })

    expect(wrapper.find('.progress-value').text()).toBe('0%')
    expect(bar(wrapper).attributes('aria-valuemax')).toBe('1')
  })

  it('marks the end of the fill only when the bar is partly full', () => {
    const partial = (value) =>
      mount(ProgressBar, { props: { label: 'x', value, max: 10 } })
        .find('.progress-fill')
        .classes()
        .includes('is-partial')

    expect(partial(0)).toBe(false)
    expect(partial(4)).toBe(true)
    expect(partial(10)).toBe(false)
  })

  it('updates when the value changes', async () => {
    const wrapper = mount(ProgressBar, { props: { label: 'Arrays', value: 3, max: 12 } })

    await wrapper.setProps({ value: 6 })

    expect(wrapper.find('.progress-value').text()).toBe('50%')
  })

  it.each(['accent', 'success', 'cobalt'])('renders the %s tone', (tone) => {
    const wrapper = mount(ProgressBar, { props: { label: 'x', value: 1, tone } })

    expect(wrapper.classes()).toContain(`progress-${tone}`)
  })
})

describe('EmptyState', () => {
  it('says that nothing is here yet, above whatever it is told will appear', () => {
    const wrapper = mount(EmptyState, { slots: { default: '<p>Lessons you open will be listed here.</p>' } })

    expect(wrapper.find('.empty-label').text()).toBe('Nothing here yet')
    expect(wrapper.find('.empty-body').text()).toBe('Lessons you open will be listed here.')
  })

  it('takes a label of its own', () => {
    const wrapper = mount(EmptyState, { props: { label: 'No bookmarks' } })

    expect(wrapper.find('.empty-label').text()).toBe('No bookmarks')
  })

  it('has room for one action, and leaves no empty box when there is none', () => {
    const withAction = mount(EmptyState, { slots: { action: '<a href="/learn">See the curriculum</a>' } })
    const without = mount(EmptyState)

    expect(withAction.find('.empty-action a').attributes('href')).toBe('/learn')
    expect(without.find('.empty-action').exists()).toBe(false)
  })

  it('is not a button or a link itself', () => {
    const wrapper = mount(EmptyState, { slots: { default: '<p>Nothing.</p>' } })

    expect(wrapper.findAll('a, button')).toHaveLength(0)
  })
})

describe('RevealBox', () => {
  const mountBox = () =>
    mount(RevealBox, { props: { summary: 'Show the answer' }, slots: { default: '<p>The answer is 9.</p>' }, attachTo: document.body })

  it("is the browser's own disclosure element, closed to begin with", () => {
    const wrapper = mountBox()

    expect(wrapper.element.tagName).toBe('DETAILS')
    expect(wrapper.element.open).toBe(false)
    expect(wrapper.find('summary').text()).toBe('Show the answer')
  })

  it('holds its content inside, ready to be shown', () => {
    const wrapper = mountBox()

    expect(wrapper.find('.reveal-body').text()).toBe('The answer is 9.')
  })

  it('opens and closes', async () => {
    const wrapper = mountBox()

    wrapper.element.open = true
    expect(wrapper.element.hasAttribute('open')).toBe(true)

    wrapper.element.open = false
    expect(wrapper.element.hasAttribute('open')).toBe(false)
  })

  it('hides its arrow from screen readers, which announce open and closed themselves', () => {
    const wrapper = mountBox()

    expect(wrapper.find('summary svg').attributes('aria-hidden')).toBe('true')
  })
})
