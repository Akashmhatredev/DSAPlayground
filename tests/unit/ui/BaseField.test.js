import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import BaseField from '@/components/ui/BaseField.vue'

enableAutoUnmount(afterEach)

const options = [
  { value: 'slow', label: 'Slow' },
  { value: 'fast', label: 'Fast' },
]

const mountField = (props = {}) => mount(BaseField, { props: { label: 'Values', ...props } })
const control = (wrapper) => wrapper.find('input, select')

describe('BaseField', () => {
  it('ties its visible label to the control', () => {
    const wrapper = mountField()
    const label = wrapper.find('label')

    expect(label.text()).toBe('Values')
    expect(control(wrapper).attributes('id')).toBeTruthy()
    expect(label.attributes('for')).toBe(control(wrapper).attributes('id'))
  })

  it('gives each field on a page its own id', () => {
    const wrapper = mount({
      components: { BaseField },
      template: '<div><BaseField label="One" /><BaseField label="Two" /></div>',
    })
    const [first, second] = wrapper.findAll('input').map((input) => input.attributes('id'))

    expect(first).not.toBe(second)
  })

  describe('text input', () => {
    it('is a text input by default and shows its value', () => {
      const wrapper = mountField({ modelValue: '4, 9, 2' })

      expect(control(wrapper).attributes('type')).toBe('text')
      expect(control(wrapper).element.value).toBe('4, 9, 2')
    })

    it('reports what is typed', async () => {
      const wrapper = mountField()

      await control(wrapper).setValue('7, 1')

      expect(wrapper.emitted('update:modelValue')).toEqual([['7, 1']])
    })

    it('passes a placeholder through', () => {
      expect(control(mountField({ placeholder: 'e.g. 4, 9, 2' })).attributes('placeholder')).toBe('e.g. 4, 9, 2')
    })
  })

  describe('number input', () => {
    it('reports numbers, not text', async () => {
      const wrapper = mountField({ type: 'number', modelValue: 1 })

      await control(wrapper).setValue('42')

      expect(wrapper.emitted('update:modelValue')).toEqual([[42]])
    })

    it('reports an emptied field as empty, not as 0', async () => {
      const wrapper = mountField({ type: 'number', modelValue: 5 })

      await control(wrapper).setValue('')

      expect(wrapper.emitted('update:modelValue')).toEqual([['']])
    })
  })

  describe('select', () => {
    it('lists its options and shows the chosen one', () => {
      const wrapper = mountField({ type: 'select', options, modelValue: 'fast' })

      expect(control(wrapper).element.tagName).toBe('SELECT')
      expect(wrapper.findAll('option').map((option) => option.text())).toEqual(['Slow', 'Fast'])
      expect(control(wrapper).element.value).toBe('fast')
    })

    it('reports the option that is picked', async () => {
      const wrapper = mountField({ type: 'select', options, modelValue: 'fast' })

      await control(wrapper).setValue('slow')

      expect(wrapper.emitted('update:modelValue')).toEqual([['slow']])
    })
  })

  describe('range', () => {
    const range = (props = {}) => mountField({ type: 'range', min: 1, max: 12, step: 1, modelValue: 5, ...props })

    it('is a slider with its limits', () => {
      const input = control(range())

      expect(input.attributes('type')).toBe('range')
      expect(input.attributes('min')).toBe('1')
      expect(input.attributes('max')).toBe('12')
      expect(input.attributes('step')).toBe('1')
    })

    it('shows its current value next to the label', () => {
      const wrapper = range()
      const output = wrapper.find('output')

      expect(output.text()).toBe('5')
      expect(output.attributes('for')).toBe(control(wrapper).attributes('id'))
    })

    it('reports numbers as the slider moves', async () => {
      const wrapper = range()

      await control(wrapper).setValue('9')

      expect(wrapper.emitted('update:modelValue')).toEqual([[9]])
    })

    it('shows no value readout for other kinds of field', () => {
      expect(mountField().find('output').exists()).toBe(false)
    })
  })

  describe('hint and error', () => {
    it('shows a hint and ties it to the control', () => {
      const wrapper = mountField({ hint: 'Separate numbers with commas.' })
      const hint = wrapper.find('.field-hint')

      expect(hint.text()).toBe('Separate numbers with commas.')
      expect(control(wrapper).attributes('aria-describedby')).toBe(hint.attributes('id'))
      expect(control(wrapper).attributes('aria-invalid')).toBeUndefined()
    })

    it('has nothing to describe it when there is no hint or error', () => {
      expect(control(mountField()).attributes('aria-describedby')).toBeUndefined()
    })

    it('shows an error in place of the hint and marks the control invalid', () => {
      const wrapper = mountField({ hint: 'Separate numbers with commas.', error: 'That is not a number.' })
      const error = wrapper.find('.field-error')

      expect(wrapper.find('.field-hint').exists()).toBe(false)
      expect(error.text()).toContain('That is not a number.')
      expect(control(wrapper).attributes('aria-invalid')).toBe('true')
      expect(control(wrapper).attributes('aria-describedby')).toBe(error.attributes('id'))
      expect(wrapper.classes()).toContain('has-error')
    })

    it('says "Error" in words, so the meaning does not depend on colour', () => {
      const wrapper = mountField({ error: 'That is not a number.' })

      expect(wrapper.find('.field-error .sr-only').text()).toBe('Error:')
    })

    it('goes back to the hint when the error is fixed', async () => {
      const wrapper = mountField({ hint: 'A hint.', error: 'Wrong.' })

      await wrapper.setProps({ error: '' })

      expect(wrapper.find('.field-error').exists()).toBe(false)
      expect(wrapper.find('.field-hint').text()).toBe('A hint.')
      expect(control(wrapper).attributes('aria-invalid')).toBeUndefined()
    })
  })

  it('can be disabled', () => {
    const wrapper = mountField({ disabled: true })

    expect(control(wrapper).attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('is-disabled')
  })

  it('can be required', () => {
    expect(control(mountField({ required: true })).attributes('required')).toBeDefined()
  })
})
