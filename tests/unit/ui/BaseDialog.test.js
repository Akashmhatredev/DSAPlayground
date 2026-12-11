import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BaseDialog from '@/components/ui/BaseDialog.vue'

enableAutoUnmount(afterEach)

// A page with a button that opens a dialog, wired the way pages will use it.
const Page = {
  components: { BaseDialog },
  data: () => ({ open: false }),
  template: `
    <div>
      <button class="opener" @click="open = true">Open</button>
      <BaseDialog v-model:open="open" title="Reset progress?">
        <p>This cannot be undone.</p>
        <template #actions>
          <button class="confirm" @click="open = false">Reset</button>
        </template>
      </BaseDialog>
    </div>
  `,
}

async function mountPage() {
  const wrapper = mount(Page, { attachTo: document.body })
  const opener = wrapper.find('.opener')
  const dialog = wrapper.find('dialog')

  const openIt = async () => {
    opener.element.focus()
    await opener.trigger('click')
    await flushPromises()
  }

  return { wrapper, opener, dialog, openIt }
}

describe('BaseDialog', () => {
  it('is closed until asked to open', async () => {
    const { dialog } = await mountPage()

    expect(dialog.element.open).toBe(false)
  })

  it('opens as a modal dialog', async () => {
    // showModal(), unlike show(), is what blocks the page behind the dialog.
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
    const { dialog, openIt } = await mountPage()

    await openIt()

    expect(dialog.element.open).toBe(true)
    expect(showModal).toHaveBeenCalledTimes(1)
    showModal.mockRestore()
  })

  it('is named by its title', async () => {
    const { dialog } = await mountPage()
    const title = dialog.find('h2')

    expect(title.text()).toBe('Reset progress?')
    expect(dialog.attributes('aria-labelledby')).toBe(title.attributes('id'))
  })

  it('shows its content and its actions', async () => {
    const { dialog, openIt } = await mountPage()

    await openIt()

    expect(dialog.find('.dialog-body').text()).toBe('This cannot be undone.')
    expect(dialog.find('.dialog-actions .confirm').exists()).toBe(true)
  })

  it('leaves out the actions row when there are no actions', () => {
    const wrapper = mount(BaseDialog, { props: { title: 'Plain' }, attachTo: document.body })

    expect(wrapper.find('.dialog-actions').exists()).toBe(false)
  })

  it('opens straight away when mounted already open', async () => {
    const wrapper = mount(BaseDialog, { props: { title: 'Plain', open: true }, attachTo: document.body })
    await flushPromises()

    expect(wrapper.find('dialog').element.open).toBe(true)
  })

  it('has a labelled close button that closes it', async () => {
    const { wrapper, dialog, openIt } = await mountPage()
    await openIt()

    const close = dialog.find('.dialog-close')
    expect(close.attributes('aria-label')).toBe('Close')

    await close.trigger('click')
    await flushPromises()

    expect(dialog.element.open).toBe(false)
    expect(wrapper.vm.open).toBe(false)
  })

  it('closes on Escape', async () => {
    const { wrapper, dialog, openIt } = await mountPage()
    await openIt()

    // Browsers turn Escape on a modal dialog into a "cancel" event.
    await dialog.trigger('cancel')
    await flushPromises()

    expect(dialog.element.open).toBe(false)
    expect(wrapper.vm.open).toBe(false)
  })

  it('closes when the backdrop is clicked', async () => {
    const { dialog, openIt } = await mountPage()
    await openIt()

    // A click outside the frame lands on the dialog element itself.
    await dialog.trigger('click')
    await flushPromises()

    expect(dialog.element.open).toBe(false)
  })

  it('stays open when its content is clicked', async () => {
    const { dialog, openIt } = await mountPage()
    await openIt()

    await dialog.find('.dialog-body p').trigger('click')
    await flushPromises()

    expect(dialog.element.open).toBe(true)
  })

  it('closes when the page sets open to false, as an action button does', async () => {
    const { dialog, openIt } = await mountPage()
    await openIt()

    await dialog.find('.confirm').trigger('click')
    await flushPromises()

    expect(dialog.element.open).toBe(false)
  })

  it.each([
    ['the close button', (dialog) => dialog.find('.dialog-close').trigger('click')],
    ['Escape', (dialog) => dialog.trigger('cancel')],
    ['the backdrop', (dialog) => dialog.trigger('click')],
    ['an action', (dialog) => dialog.find('.confirm').trigger('click')],
  ])('returns focus to the button that opened it after closing with %s', async (label, close) => {
    const { opener, dialog, openIt } = await mountPage()
    await openIt()
    // While it is open, focus is not on the opener.
    dialog.find('.dialog-close').element.focus()
    expect(document.activeElement).not.toBe(opener.element)

    await close(dialog)
    await flushPromises()

    expect(document.activeElement).toBe(opener.element)
  })

  it('can be opened again after closing', async () => {
    const { dialog, openIt } = await mountPage()

    await openIt()
    await dialog.trigger('cancel')
    await flushPromises()
    await openIt()

    expect(dialog.element.open).toBe(true)
  })

  it('accepts a custom label for the close button', () => {
    const wrapper = mount(BaseDialog, {
      props: { title: 'Plain', closeLabel: 'Dismiss' },
      attachTo: document.body,
    })

    expect(wrapper.find('.dialog-close').attributes('aria-label')).toBe('Dismiss')
  })
})
