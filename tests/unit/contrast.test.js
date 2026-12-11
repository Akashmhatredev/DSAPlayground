import { describe, expect, it } from 'vitest'
import { contrastGrade, contrastRatio, isHexColor, parseHex, relativeLuminance } from '@/utils/contrast'

describe('isHexColor', () => {
  it('accepts 3- and 6-digit hex colours in either case', () => {
    for (const value of ['#fff', '#FFF', '#16130e', '#FF4F0A', ' #fff ']) {
      expect(isHexColor(value), value).toBe(true)
    }
  })

  it('rejects everything else', () => {
    for (const value of ['fff', '#ffff', '#gggggg', 'red', 'rgb(0,0,0)', 'var(--ink)', '', null, 12]) {
      expect(isHexColor(value), String(value)).toBe(false)
    }
  })
})

describe('parseHex', () => {
  it('splits a colour into its red, green and blue parts', () => {
    expect(parseHex('#ff4f0a')).toEqual({ r: 255, g: 79, b: 10 })
  })

  it('expands the 3-digit short form', () => {
    expect(parseHex('#fa0')).toEqual(parseHex('#ffaa00'))
  })

  it('throws on a value that is not a hex colour', () => {
    expect(() => parseHex('orange')).toThrow(/Not a hex colour/)
  })
})

describe('relativeLuminance', () => {
  it('is 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000000')).toBe(0)
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 10)
  })

  it('weights green as brighter than red, and red as brighter than blue', () => {
    expect(relativeLuminance('#00ff00')).toBeGreaterThan(relativeLuminance('#ff0000'))
    expect(relativeLuminance('#ff0000')).toBeGreaterThan(relativeLuminance('#0000ff'))
  })
})

describe('contrastRatio', () => {
  it('is 21 for black on white, the largest possible value', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 10)
  })

  it('is 1 for a colour against itself', () => {
    expect(contrastRatio('#2143d6', '#2143d6')).toBe(1)
  })

  it('does not depend on which colour is given first', () => {
    expect(contrastRatio('#16130e', '#f4ecd9')).toBe(contrastRatio('#f4ecd9', '#16130e'))
  })

  it('matches published reference values', () => {
    // #767676 is the well-known lightest grey that passes AA on white.
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
    expect(contrastRatio('#ff0000', '#ffffff')).toBeCloseTo(4.0, 2)
  })
})

describe('contrastGrade', () => {
  it('grades ratios at the WCAG thresholds', () => {
    expect(contrastGrade(21)).toBe('AAA')
    expect(contrastGrade(7)).toBe('AAA')
    expect(contrastGrade(6.99)).toBe('AA')
    expect(contrastGrade(4.5)).toBe('AA')
    expect(contrastGrade(4.49)).toBe('AA large')
    expect(contrastGrade(3)).toBe('AA large')
    expect(contrastGrade(2.99)).toBe('fail')
  })
})
