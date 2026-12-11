import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import BaseButton from '@/components/ui/BaseButton.vue'
import { routerAt } from '../helpers'

enableAutoUnmount(afterEach)

const mountButton = async (props = {}, slot = 'Run') =>
  mount(BaseButton, {
    props,
    slots: { default: slot },
    global: { plugins: [await routerAt('/')] },
  })

describe('BaseButton', () => {
  it('renders a real button that does not submit forms by default', async () => {
    const wrapper = await mountButton()

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.text()).toBe('Run')
  })

  it('defaults to the secondary variant at medium size', async () => {
    const wrapper = await mountButton()

    expect(wrapper.classes()).toEqual(expect.arrayContaining(['button', 'button-secondary', 'button-md']))
  })

  it.each(['primary', 'secondary', 'ghost'])('renders the %s variant', async (variant) => {
    const wrapper = await mountButton({ variant })

    expect(wrapper.classes()).toContain(`button-${variant}`)
  })

  it('renders the small size', async () => {
    const wrapper = await mountButton({ size: 'sm' })

    expect(wrapper.classes()).toContain('button-sm')
  })

  it('passes the button type through', async () => {
    const wrapper = await mountButton({ type: 'submit' })

    expect(wrapper.attributes('type')).toBe('submit')
  })

  it('emits a click when pressed', async () => {
    const wrapper = await mountButton()

    await wrapper.trigger('click')

    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('does not respond to clicks when disabled', async () => {
    const wrapper = await mountButton({ disabled: true })

    await wrapper.trigger('click')

    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('has no pressed state unless asked for one', async () => {
    const wrapper = await mountButton()

    expect(wrapper.attributes('aria-pressed')).toBeUndefined()
  })

  it('announces its on and off state as a toggle', async () => {
    const wrapper = await mountButton({ pressed: false })
    expect(wrapper.attributes('aria-pressed')).toBe('false')

    await wrapper.setProps({ pressed: true })
    expect(wrapper.attributes('aria-pressed')).toBe('true')
  })

  it('becomes a router link when given a route', async () => {
    const wrapper = await mountButton({ to: { name: 'styleguide' } })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/styleguide')
    expect(wrapper.attributes('type')).toBeUndefined()
    expect(wrapper.classes()).toContain('button')
  })

  it('becomes an ordinary link when given an address', async () => {
    const wrapper = await mountButton({ href: 'https://example.com/docs' })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('https://example.com/docs')
  })

  it('renders a disabled link with no destination and says it is unavailable', async () => {
    const wrapper = await mountButton({ to: { name: 'home' }, disabled: true })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBeUndefined()
    expect(wrapper.attributes('role')).toBe('link')
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('renders slot content, such as an icon beside the text', async () => {
    const wrapper = await mountButton({}, '<svg class="probe"></svg> Play')

    expect(wrapper.find('svg.probe').exists()).toBe(true)
    expect(wrapper.text()).toBe('Play')
  })
})
