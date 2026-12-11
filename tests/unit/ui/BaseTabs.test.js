import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import BaseTabs from '@/components/ui/BaseTabs.vue'

enableAutoUnmount(afterEach)

const tabs = [
  { id: 'learn', label: 'Learn' },
  { id: 'experiment', label: 'Experiment' },
  { id: 'understand', label: 'Understand' },
]

const mountTabs = (props = {}) =>
  mount(BaseTabs, {
    attachTo: document.body,
    props: { tabs, label: 'Lesson phases', ...props },
    slots: {
      learn: '<p>Learn panel</p>',
      experiment: '<p>Experiment panel</p>',
      understand: '<p>Understand panel</p>',
    },
  })

const buttons = (wrapper) => wrapper.findAll('[role="tab"]')
const selected = (wrapper) => buttons(wrapper).find((tab) => tab.attributes('aria-selected') === 'true')
const visiblePanels = (wrapper) =>
  wrapper.findAll('[role="tabpanel"]').filter((panel) => panel.attributes('hidden') === undefined)

describe('BaseTabs', () => {
  it('renders a named tab list with one tab per entry', () => {
    const wrapper = mountTabs()
    const list = wrapper.find('[role="tablist"]')

    expect(list.attributes('aria-label')).toBe('Lesson phases')
    expect(buttons(wrapper).map((tab) => tab.text())).toEqual(['Learn', 'Experiment', 'Understand'])
  })

  it('opens the first tab when nothing is chosen', () => {
    const wrapper = mountTabs()

    expect(selected(wrapper).text()).toBe('Learn')
    expect(visiblePanels(wrapper)).toHaveLength(1)
    expect(visiblePanels(wrapper)[0].text()).toBe('Learn panel')
  })

  it('opens the tab named by v-model', () => {
    const wrapper = mountTabs({ modelValue: 'understand' })

    expect(selected(wrapper).text()).toBe('Understand')
    expect(visiblePanels(wrapper)[0].text()).toBe('Understand panel')
  })

  it('falls back to the first tab when v-model names a tab that does not exist', () => {
    expect(selected(mountTabs({ modelValue: 'nope' })).text()).toBe('Learn')
  })

  it('links every tab to its panel and every panel back to its tab', () => {
    const wrapper = mountTabs()
    const panels = wrapper.findAll('[role="tabpanel"]')

    buttons(wrapper).forEach((tab, index) => {
      expect(tab.attributes('aria-controls')).toBe(panels[index].attributes('id'))
      expect(panels[index].attributes('aria-labelledby')).toBe(tab.attributes('id'))
    })
  })

  it('keeps every panel in the page so the links between tabs and panels stay valid', () => {
    expect(mountTabs().findAll('[role="tabpanel"]')).toHaveLength(3)
  })

  it('lets Tab reach only the open tab, then the open panel', () => {
    const wrapper = mountTabs({ modelValue: 'experiment' })

    expect(buttons(wrapper).map((tab) => tab.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
    expect(visiblePanels(wrapper)[0].attributes('tabindex')).toBe('0')
  })

  it('opens a tab when it is clicked and reports the change', async () => {
    const wrapper = mountTabs({
      'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
    })

    await buttons(wrapper)[1].trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['experiment']])
    expect(selected(wrapper).text()).toBe('Experiment')
    expect(visiblePanels(wrapper)[0].text()).toBe('Experiment panel')
  })

  describe('keyboard', () => {
    const controlled = (modelValue) => {
      const wrapper = mountTabs({
        modelValue,
        'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
      })
      return wrapper
    }

    const press = async (wrapper, key) => {
      await wrapper.find('[role="tablist"]').trigger('keydown', { key })
      await wrapper.vm.$nextTick()
    }

    it.each([
      ['ArrowRight', 'learn', 'Experiment'],
      ['ArrowRight', 'understand', 'Learn'],
      ['ArrowLeft', 'experiment', 'Learn'],
      ['ArrowLeft', 'learn', 'Understand'],
      ['Home', 'understand', 'Learn'],
      ['End', 'learn', 'Understand'],
    ])('%s from "%s" opens and focuses %s', async (key, from, expected) => {
      const wrapper = controlled(from)

      await press(wrapper, key)

      expect(selected(wrapper).text()).toBe(expected)
      expect(document.activeElement).toBe(selected(wrapper).element)
      expect(visiblePanels(wrapper)).toHaveLength(1)
    })

    it('ignores other keys, so Tab and typing behave as usual', async () => {
      const wrapper = controlled('learn')

      await press(wrapper, 'Tab')
      await press(wrapper, 'a')
      await press(wrapper, 'ArrowDown')

      expect(selected(wrapper).text()).toBe('Learn')
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })
  })

  it('gives two tab groups on one page different ids', () => {
    const wrapper = mount({
      components: { BaseTabs },
      data: () => ({ tabs }),
      template: '<div><BaseTabs :tabs="tabs" label="One" /><BaseTabs :tabs="tabs" label="Two" /></div>',
    })
    const ids = wrapper.findAll('[role="tab"]').map((tab) => tab.attributes('id'))

    expect(new Set(ids).size).toBe(6)
  })
})
