import { describe, expect, it } from 'vitest'
import { GROWTH_IDS, GROWTH_RATES, describeDuration, formatCount, growthById, stepsFor } from '@/utils/growth'

const rate = (id) => growthById(id)

describe('the growth rates', () => {
  it('are the seven common ones, from the slowest growth to the fastest', () => {
    expect(GROWTH_IDS).toEqual(['constant', 'logarithmic', 'linear', 'linearithmic', 'quadratic', 'exponential', 'factorial'])
    expect(GROWTH_RATES.map((entry) => entry.rank)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('each have a name, a formula, a notation and a plain meaning', () => {
    for (const entry of GROWTH_RATES) {
      expect(entry.name, entry.id).toMatch(/^[A-Z][a-z]+$/)
      expect(entry.notation, entry.id).toBe(`O(${entry.formula})`)
      expect(entry.plain, entry.id).toMatch(/^[A-Z].{15,}\.$/)
    }
  })

  it('really are in order: for a large input each one takes more steps than the one before', () => {
    for (const n of [30, 50, 100]) {
      const steps = GROWTH_RATES.map((entry) => entry.steps(n))
      for (let index = 1; index < steps.length; index += 1) expect(steps[index], `${GROWTH_IDS[index]} at ${n}`).toBeGreaterThan(steps[index - 1])
    }
  })

  it.each([
    ['constant', [1, 1, 1]],
    ['linear', [1, 10, 30]],
    ['quadratic', [1, 100, 900]],
    ['exponential', [2, 1024, 1073741824]],
    ['factorial', [1, 3628800, 2.6525285981219107e32]],
  ])('%s takes the right number of steps for 1, 10 and 30 items', (id, expected) => {
    expect([1, 10, 30].map((n) => rate(id).steps(n))).toEqual(expected)
  })

  it('counts halvings for the logarithm: 3 for 8, 10 for 1,024, none for 1', () => {
    expect([1, 2, 8, 1024].map((n) => rate('logarithmic').steps(n))).toEqual([0, 1, 3, 10])
    expect(rate('linearithmic').steps(8)).toBe(24)
  })

  it('knows the exact whole number where there is one, however large', () => {
    expect(rate('factorial').exact(20)).toBe(2432902008176640000n)
    expect(rate('factorial').exact(30)).toBe(265252859812191058636308480000000n)
    expect(rate('exponential').exact(30)).toBe(1073741824n)
    expect(rate('factorial').exact(0)).toBe(1n)
    expect(rate('logarithmic').exact).toBeUndefined()
  })

  it('doubles the exponential and multiplies the factorial with each extra item', () => {
    for (let n = 1; n < 20; n += 1) {
      expect(rate('exponential').exact(n + 1)).toBe(rate('exponential').exact(n) * 2n)
      expect(rate('factorial').exact(n + 1)).toBe(rate('factorial').exact(n) * BigInt(n + 1))
    }
  })

  it('has nothing for an id that is not a growth rate', () => {
    expect(growthById('cubic')).toBeNull()
    expect(growthById(undefined)).toBeNull()
  })
})

describe('formatCount', () => {
  it.each([
    [1, '1'],
    [100, '100'],
    [1024, '1,024'],
    [3628800, '3,628,800'],
    [2432902008176640000n, '2,432,902,008,176,640,000'],
    [0, '0'],
  ])('writes the whole number %s in full, with its digits grouped', (value, expected) => {
    expect(formatCount(value)).toBe(expected)
  })

  it.each([
    [3.3219, 'about 3.3'],
    [33.219, 'about 33.2'],
    [147.2, 'about 147'],
    [0.5, 'about 0.5'],
  ])('marks %s as an approximation', (value, expected) => {
    expect(formatCount(value)).toBe(expected)
  })

  it('does not pretend to exact digits it does not have', () => {
    expect(formatCount(2 ** 60)).toMatch(/^about 1,152,921,504,606,846,976$/)
    expect(formatCount(Infinity)).toBe('too many to write down')
  })

  it('gives the steps of a growth rate exactly when it can and roughly when it cannot', () => {
    expect(stepsFor(rate('factorial'), 30)).toBe('265,252,859,812,191,058,636,308,480,000,000')
    expect(stepsFor(rate('logarithmic'), 10)).toBe('about 3.3')
    expect(stepsFor(rate('linear'), 10)).toBe('10')
  })
})

describe('describeDuration: an illustration of how long a number of steps would take', () => {
  it.each([
    [1, 'less than a second'],
    [999, 'less than a second'],
    [1000, 'about 1 second'],
    [1024, 'about 1 second'],
    [1499, 'about 1 second'],
    [1500, 'about 2 seconds'],
    [59_999, 'about 60 seconds'],
    [60_000, 'about 1 minute'],
    [3_628_800, 'about 1 hour'],
    [7_200_000, 'about 2 hours'],
    [86_400_000, 'about 1 day'],
    [6_227_020_800, 'about 72 days'],
    [31_536_000_000, 'about 1 year'],
    [87_178_291_200, 'about 3 years'],
  ])('%i steps at one a millisecond is %s', (steps, expected) => {
    expect(describeDuration(steps)).toBe(expected)
  })

  it('rounds a huge number of years to its two leading digits, so that it reads as "about"', () => {
    // 20! milliseconds.
    expect(describeDuration(2432902008176640000n)).toBe('about 77,000,000 years')
    // 30! milliseconds: a number of years 22 digits long.
    expect(describeDuration(265252859812191058636308480000000n)).toBe('about 8,400,000,000,000,000,000,000 years')
  })

  it('takes whole numbers that are too large to be exact as ordinary numbers', () => {
    expect(describeDuration(2 ** 40)).toBe('about 35 years')
  })

  it('can use another time per step', () => {
    expect(describeDuration(1000, 60)).toBe('about 1 minute')
  })

  it('treats nonsense as no time at all', () => {
    expect(describeDuration(NaN)).toBe('less than a second')
    expect(describeDuration(-5)).toBe('less than a second')
  })
})
