import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import LineChart from '@/components/charts/LineChart.vue'
import { axisTop, clipLine, formatTick, linePath, linearScale, linearTicks, logScale, logTicks, powerOfTen } from '@/utils/chart'

enableAutoUnmount(afterEach)

describe('linearScale', () => {
  it('maps the ends of the domain onto the ends of the range, and the middle onto the middle', () => {
    const scale = linearScale([0, 100], [50, 250])

    expect([0, 50, 100].map(scale)).toEqual([50, 150, 250])
  })

  it('can run backwards, as the upright scale of a chart does', () => {
    const scale = linearScale([0, 10], [300, 20])

    expect(scale(0)).toBe(300)
    expect(scale(10)).toBe(20)
    expect(scale(5)).toBe(160)
  })

  it('goes on in a straight line beyond the domain', () => {
    expect(linearScale([0, 10], [0, 100])(20)).toBe(200)
  })

  it('does not divide by zero when the domain is a single value', () => {
    expect(Number.isFinite(linearScale([5, 5], [0, 100])(5))).toBe(true)
  })
})

describe('logScale', () => {
  const scale = logScale([1, 1000], [300, 0])

  it('spaces 1, 10, 100 and 1,000 evenly', () => {
    expect([1, 10, 100, 1000].map((value) => Math.round(scale(value)))).toEqual([300, 200, 100, 0])
  })

  it('puts anything below the bottom of the scale on the bottom line', () => {
    expect(scale(0.2)).toBe(300)
    expect(scale(0)).toBe(300)
  })

  it('goes up as the value goes up', () => {
    const positions = [1, 2, 5, 50, 500].map(scale)

    for (let index = 1; index < positions.length; index += 1) expect(positions[index]).toBeLessThan(positions[index - 1])
  })
})

describe('linearTicks', () => {
  it.each([
    [100, [0, 20, 40, 60, 80, 100]],
    [10, [0, 2, 4, 6, 8, 10]],
    [5, [0, 1, 2, 3, 4, 5]],
    [3, [0, 1, 2, 3]],
    [1, [0, 0.2, 0.4, 0.6, 0.8, 1]],
    [900, [0, 200, 400, 600, 800, 1000]],
    [33.2, [0, 10, 20, 30, 40]],
  ])('for a largest value of %d gives %j', (max, expected) => {
    expect(linearTicks(max)).toEqual(expected)
  })

  it('always starts at 0, ends at or above the largest value, and steps evenly', () => {
    for (const max of [1, 3, 7, 16, 28, 64, 99, 101, 450, 4950, 65535, 1048576]) {
      const ticks = linearTicks(max)
      const step = ticks[1] - ticks[0]

      expect(ticks[0], `max ${max}`).toBe(0)
      expect(ticks.at(-1), `max ${max}`).toBeGreaterThanOrEqual(max)
      expect(ticks.at(-1) - max, `max ${max}`).toBeLessThan(step)
      expect(ticks.length, `max ${max}`).toBeLessThanOrEqual(8)
      ticks.forEach((tick, index) => expect(tick).toBeCloseTo(index * step, 9))
    }
  })

  it('uses steps of 1, 2 or 5 times a power of ten', () => {
    for (const max of [3, 16, 64, 450, 4950, 65535]) {
      const step = linearTicks(max)[1]
      const leading = step / 10 ** Math.floor(Math.log10(step))
      expect([1, 2, 5]).toContain(Math.round(leading))
    }
  })

  it('can aim for fewer of them', () => {
    expect(linearTicks(100, 2)).toEqual([0, 50, 100])
  })

  it('still gives a scale when there is nothing to show', () => {
    expect(linearTicks(0)).toEqual([0, 1])
    expect(linearTicks(-4)).toEqual([0, 1])
  })
})

describe('logTicks', () => {
  it('gives each power of ten from 1 up to the first one that reaches the largest value', () => {
    expect(logTicks(1024)).toEqual([1, 10, 100, 1000, 10000])
    expect(logTicks(100)).toEqual([1, 10, 100])
    expect(logTicks(101)).toEqual([1, 10, 100, 1000])
  })

  it('thins them out evenly when there would be too many', () => {
    expect(logTicks(3628800)).toEqual([1, 100, 1e4, 1e6, 1e8])
    // 30! is about 2.65 followed by 32 digits.
    expect(logTicks(2.65e32).map((tick) => Math.round(Math.log10(tick)))).toEqual([0, 6, 12, 18, 24, 30, 36])
  })

  it('never has more than seven, and always reaches the largest value', () => {
    for (const max of [1, 5, 99, 1e3, 1e7, 3.6e6, 2.4e18, 2.65e32, 1e100]) {
      const ticks = logTicks(max)
      expect(ticks.length, `max ${max}`).toBeLessThanOrEqual(7)
      expect(ticks[0]).toBe(1)
      expect(ticks.at(-1), `max ${max}`).toBeGreaterThanOrEqual(max)
    }
  })

  it('has at least two, so that there is always a scale to draw', () => {
    expect(logTicks(1)).toEqual([1, 10])
    expect(logTicks(0)).toEqual([1, 10])
  })
})

describe('axisTop', () => {
  it('is the last tick of the scale that will be drawn', () => {
    expect(axisTop(100)).toBe(100)
    expect(axisTop(33.2)).toBe(40)
    expect(axisTop(1024, 'log')).toBe(10000)
    expect(axisTop(3628800, 'log')).toBe(1e8)
  })
})

describe('formatTick', () => {
  it.each([
    [0, '0'],
    [20, '20'],
    [0.2, '0.2'],
    [1000, '1,000'],
    [9999, '9,999'],
    [10000, '10 thousand'],
    [250000, '250 thousand'],
    [1e6, '1 million'],
    [2.5e6, '2.5 million'],
    [1e8, '100 million'],
    [1e9, '1 billion'],
    [1e12, '1 trillion'],
    [1e15, '10¹⁵'],
    [1e30, '10³⁰'],
  ])('writes %d as "%s"', (value, expected) => {
    expect(formatTick(value)).toBe(expected)
  })

  it('writes a power of ten with a raised number', () => {
    expect(powerOfTen(6)).toBe('10⁶')
    expect(powerOfTen(24)).toBe('10²⁴')
  })
})

describe('clipLine', () => {
  const rising = [1, 2, 4, 8, 16].map((y, index) => ({ x: index + 1, y }))

  it('leaves a line that fits alone', () => {
    expect(clipLine(rising, 20)).toEqual({ pieces: [rising], exits: [] })
  })

  it('cuts a line where it crosses the ceiling, and says where it left', () => {
    const { pieces, exits } = clipLine(rising, 10)

    // It passes 10 a quarter of the way from (4, 8) to (5, 16).
    expect(exits).toEqual([{ x: 4.25, y: 10 }])
    expect(pieces).toEqual([[...rising.slice(0, 4), { x: 4.25, y: 10 }]])
  })

  it('treats a point exactly on the ceiling as inside', () => {
    expect(clipLine(rising, 16).exits).toEqual([])
  })

  it('handles a line that goes out and comes back in', () => {
    const hill = [0, 10, 30, 10, 0].map((y, index) => ({ x: index, y }))
    const { pieces, exits } = clipLine(hill, 20)

    expect(exits).toEqual([{ x: 1.5, y: 20 }])
    expect(pieces).toEqual([
      [hill[0], hill[1], { x: 1.5, y: 20 }],
      [{ x: 2.5, y: 20 }, hill[3], hill[4]],
    ])
  })

  it('marks a line that starts above the ceiling at its first point', () => {
    const high = [
      { x: 1, y: 50 },
      { x: 2, y: 60 },
    ]

    expect(clipLine(high, 10)).toEqual({ pieces: [], exits: [{ x: 1, y: 10 }] })
  })

  it('has nothing to draw for no points', () => {
    expect(clipLine([], 10)).toEqual({ pieces: [], exits: [] })
  })
})

describe('linePath', () => {
  it('draws straight lines through the points, in order', () => {
    expect(
      linePath([
        { x: 0, y: 10 },
        { x: 5.5, y: 20.123 },
        { x: 9, y: 3 },
      ]),
    ).toBe('M0 10 L5.5 20.12 L9 3')
  })

  it('is empty for no points', () => {
    expect(linePath([])).toBe('')
  })
})

describe('LineChart', () => {
  const squares = { id: 'squares', label: 'n squared', short: 'n²', color: '--chart-1', points: [1, 2, 3, 4, 5].map((n) => ({ x: n, y: n * n })) }
  const doubles = { id: 'doubles', label: 'Twice n', short: '2n', color: '--chart-2', points: [1, 2, 3, 4, 5].map((n) => ({ x: n, y: 2 * n })) }
  const counted = { id: 'counted', label: 'Counted', color: '--chart-2', kind: 'dots', points: [1, 2, 3, 4, 5].map((n) => ({ x: n, y: n * n })) }

  function mountChart(props = {}) {
    return mount(LineChart, {
      props: { series: [squares, doubles], xDomain: [1, 5], yMax: 25, xLabel: 'Input size', yLabel: 'Steps', description: 'Two lines rising.', ...props },
      attachTo: document.body,
    })
  }

  it('is one picture, described in words', () => {
    const wrapper = mountChart()
    const picture = wrapper.find('svg')

    expect(picture.attributes('role')).toBe('img')
    expect(picture.attributes('aria-label')).toBe('Two lines rising.')
    // Everything drawn inside it is decoration to a screen reader: the description says it all.
    for (const group of wrapper.findAll('svg > g')) expect(group.attributes('aria-hidden')).toBe('true')
  })

  it('draws one line for each series, in the colour it was given', () => {
    const wrapper = mountChart()
    const lines = wrapper.findAll('.chart-line')

    expect(lines).toHaveLength(2)
    expect(lines.map((line) => line.attributes('style'))).toEqual(['stroke: var(--chart-1);', 'stroke: var(--chart-2);'])
    expect(lines[0].attributes('d')).toMatch(/^M[\d.]+ [\d.]+( L[\d.]+ [\d.]+){4}$/)
  })

  it('draws a rising line going up the page', () => {
    const wrapper = mountChart()
    const ys = [...wrapper.find('.chart-line').attributes('d').matchAll(/[ML][\d.]+ ([\d.]+)/g)].map((match) => Number(match[1]))

    for (let index = 1; index < ys.length; index += 1) expect(ys[index]).toBeLessThan(ys[index - 1])
  })

  it('draws a series of dots as dots, one for each point', () => {
    const wrapper = mountChart({ series: [squares, counted] })

    expect(wrapper.findAll('.chart-dot')).toHaveLength(5)
    expect(wrapper.findAll('.chart-line')).toHaveLength(1)
    expect(Number(wrapper.find('.chart-dot').attributes('r'))).toBeGreaterThanOrEqual(4)
  })

  it('numbers both scales and names them', () => {
    const wrapper = mountChart()
    const ticks = wrapper.findAll('.chart-tick').map((tick) => tick.text())

    expect(ticks).toEqual(['0', '5', '10', '15', '20', '25', '1', '2', '3', '4', '5'])
    expect(wrapper.findAll('.chart-title').map((title) => title.text())).toEqual(['Input size', 'Steps'])
  })

  it('cuts a line that goes above the top of the scale, and marks where it left', () => {
    const wrapper = mountChart({ yMax: 10 })
    const [tall, short] = wrapper.findAll('.chart-series')

    expect(tall.findAll('.chart-exit')).toHaveLength(1)
    expect(short.findAll('.chart-exit')).toHaveLength(0)
    // n² passes 10 between n = 3 and n = 4, so only three of its points and the crossing are drawn.
    expect(tall.find('.chart-line').attributes('d').match(/[ML]/g)).toHaveLength(4)
  })

  it('names each line at its end, and a cut-off line at the top', () => {
    const fits = mountChart().findAll('.chart-label').map((label) => label.text())
    const cut = mountChart({ yMax: 10 }).findAll('.chart-label').map((label) => label.text())

    expect(fits.sort()).toEqual(['2n', 'n²'])
    expect(cut.sort()).toEqual(['2n', 'n²'])
  })

  it('does not draw two names on top of each other', () => {
    const twin = { ...doubles, id: 'twin', short: 'also 2n' }
    const wrapper = mountChart({ series: [doubles, twin] })

    expect(wrapper.findAll('.chart-label')).toHaveLength(1)
  })

  it('can leave the names off', () => {
    expect(mountChart({ endLabels: false }).findAll('.chart-label')).toHaveLength(0)
  })

  it('lists what each mark shows, with a key shaped like the mark', () => {
    const wrapper = mountChart({ series: [squares, counted] })
    const items = wrapper.findAll('.chart-legend-item')

    expect(items.map((item) => item.text())).toEqual(['n squared', 'Counted'])
    expect(items[0].find('.chart-key').classes()).not.toContain('is-dot')
    expect(items[1].find('.chart-key').classes()).toContain('is-dot')
  })

  it('can leave the list out when the page already has one', () => {
    expect(mountChart({ legend: false }).find('.chart-legend').exists()).toBe(false)
  })

  it('marks a chosen position with an upright line and names it in the list', () => {
    const wrapper = mountChart({ marker: 3, markerLabel: 'The chosen size' })

    expect(wrapper.findAll('.chart-marker-line')).toHaveLength(1)
    expect(wrapper.findAll('.chart-legend-item').at(-1).text()).toBe('The chosen size')
    expect(mountChart().find('.chart-marker-line').exists()).toBe(false)
  })

  it('shades the chart from a position to its right-hand edge', () => {
    const wrapper = mountChart({ shadeFrom: 3 })
    const shade = wrapper.find('.chart-shade')
    const marker = mountChart({ marker: 3 }).find('.chart-marker-line')

    expect(Number(shade.attributes('x'))).toBeCloseTo(Number(marker.attributes('x1')), 5)
    expect(Number(shade.attributes('width'))).toBeGreaterThan(0)
    expect(mountChart().find('.chart-shade').exists()).toBe(false)
  })

  it('uses a tenfold scale when asked', () => {
    const wrapper = mountChart({ scale: 'log', yMax: 1000 })
    const ticks = wrapper.findAll('.chart-tick').map((tick) => tick.text())

    expect(ticks.slice(0, 4)).toEqual(['1', '10', '100', '1,000'])
  })

  it('shows every series at the nearest position when the pointer is over it, and hides it again', async () => {
    const wrapper = mountChart()
    const box = wrapper.find('.chart-box')
    box.element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 371 })
    // The left-hand end of the plot is the start of the domain.
    const left = Number(wrapper.find('.chart-axis').attributes('x1'))
    const right = Number(wrapper.find('.chart-axis').attributes('x2'))

    await box.trigger('pointermove', { clientX: left + (right - left) * 0.52 })

    expect(wrapper.find('.chart-readout-title').text()).toBe('Input size: 3')
    expect(wrapper.findAll('.chart-readout-row').map((row) => row.text())).toEqual(['9n squared', '6Twice n'])
    expect(wrapper.find('.chart-readout').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.chart-crosshair').exists()).toBe(true)

    await box.trigger('pointerleave')
    expect(wrapper.find('.chart-readout').exists()).toBe(false)
  })

  it('reports the position that was pressed, kept inside the chart', async () => {
    const wrapper = mountChart()
    const box = wrapper.find('.chart-box')
    box.element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 371 })

    await box.trigger('pointerdown', { clientX: 5000 })
    await box.trigger('pointerdown', { clientX: -50 })

    expect(wrapper.emitted('pick')).toEqual([[5], [1]])
  })

  it('writes values in the readout the way it is told to', async () => {
    const wrapper = mountChart({ formatValue: (value) => `${value} cells` })
    const box = wrapper.find('.chart-box')
    box.element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 371 })

    await box.trigger('pointermove', { clientX: 0 })

    expect(wrapper.find('.chart-readout-value').text()).toBe('1 cells')
  })

  it('has room for a caption of the page under it', () => {
    const wrapper = mount(LineChart, {
      props: { series: [squares], xDomain: [1, 5], yMax: 25, xLabel: 'x', yLabel: 'y', description: 'A line.' },
      slots: { default: '<p class="note">A note about this chart.</p>' },
    })

    expect(wrapper.find('figcaption .note').text()).toBe('A note about this chart.')
  })
})
