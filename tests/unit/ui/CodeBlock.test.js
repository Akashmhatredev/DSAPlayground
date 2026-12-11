import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import CodeBlock from '@/components/ui/CodeBlock.vue'

enableAutoUnmount(afterEach)

const code = `function double(n) {
  // twice as big
  return n * 2
}
`

const mountBlock = (props = {}) => mount(CodeBlock, { props: { code, ...props } })
const lines = (wrapper) => wrapper.findAll('.code-line')
const markedNumbers = (wrapper) =>
  lines(wrapper)
    .filter((line) => line.classes().includes('is-marked'))
    .map((line) => line.find('.code-number').text())

describe('CodeBlock', () => {
  it('shows one row per line of code and ignores the final line break', () => {
    expect(lines(mountBlock())).toHaveLength(4)
  })

  it('shows the code text unchanged, line by line', () => {
    const shown = lines(mountBlock()).map((line) => line.find('.code-text').element.textContent)

    expect(shown.join('')).toBe(code)
  })

  it('keeps blank lines in the middle of the code', () => {
    const wrapper = mountBlock({ code: 'a\n\nb' })

    expect(lines(wrapper)).toHaveLength(3)
    expect(lines(wrapper)[1].find('.code-text').element.textContent).toBe('\n')
  })

  it('numbers the lines from 1', () => {
    const numbers = mountBlock().findAll('.code-number')

    expect(numbers.map((number) => number.text())).toEqual(['1', '2', '3', '4'])
  })

  it('can start numbering somewhere else', () => {
    const numbers = mountBlock({ startLine: 10 }).findAll('.code-number')

    expect(numbers.map((number) => number.text())).toEqual(['10', '11', '12', '13'])
  })

  it('keeps line numbers out of what screen readers read', () => {
    for (const number of mountBlock().findAll('.code-number')) {
      expect(number.attributes('aria-hidden')).toBe('true')
    }
  })

  it('can hide the line numbers', () => {
    expect(mountBlock({ lineNumbers: false }).find('.code-number').exists()).toBe(false)
  })

  it('marks no lines by default', () => {
    expect(markedNumbers(mountBlock())).toEqual([])
  })

  it('marks single lines and inclusive ranges', () => {
    expect(markedNumbers(mountBlock({ highlight: [3] }))).toEqual(['3'])
    expect(markedNumbers(mountBlock({ highlight: [[2, 3]] }))).toEqual(['2', '3'])
    expect(markedNumbers(mountBlock({ highlight: [1, [3, 4]] }))).toEqual(['1', '3', '4'])
  })

  it('marks lines by the number displayed, not by position', () => {
    expect(markedNumbers(mountBlock({ startLine: 10, highlight: [11] }))).toEqual(['11'])
  })

  it('ignores marked lines that do not exist', () => {
    expect(markedNumbers(mountBlock({ highlight: [99] }))).toEqual([])
  })

  it('updates the marked line when it changes, as a visualizer will', async () => {
    const wrapper = mountBlock({ highlight: [1] })

    await wrapper.setProps({ highlight: [3] })

    expect(markedNumbers(wrapper)).toEqual(['3'])
  })

  it('colours JavaScript by kind of token', () => {
    const wrapper = mountBlock()

    expect(wrapper.find('.token-keyword').text()).toBe('function')
    expect(wrapper.find('.token-function').text()).toBe('double')
    expect(wrapper.find('.token-comment').text()).toBe('// twice as big')
    expect(wrapper.find('.token-number').text()).toBe('2')
  })

  it('shows a language it cannot colour as plain text', () => {
    const wrapper = mountBlock({ code: 'print("hello")', language: 'python' })

    expect(wrapper.find('.token-string').exists()).toBe(false)
    expect(wrapper.find('.code-text').element.textContent).toBe('print("hello")\n')
  })

  it('never treats code as markup', () => {
    const wrapper = mountBlock({ code: 'const html = "<img src=x onerror=alert(1)>"' })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.code-text').element.textContent).toContain('<img src=x onerror=alert(1)>')
  })

  it('shows a caption when it has a label', () => {
    expect(mountBlock().find('figcaption').exists()).toBe(false)
    expect(mountBlock({ label: 'double.js' }).find('figcaption').text()).toBe('double.js')
  })

  it('makes the scrolling area reachable by keyboard and gives it a name', () => {
    const region = mountBlock({ label: 'double.js' }).find('.code-scroll')

    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('role')).toBe('region')
    expect(region.attributes('aria-label')).toBe('Code: double.js')
    expect(mountBlock().find('.code-scroll').attributes('aria-label')).toBe('Code sample')
  })
})
