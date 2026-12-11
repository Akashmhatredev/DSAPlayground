import { describe, expect, it } from 'vitest'
import { contrastPairs } from '@/styles/contrast-pairs'
import css from '@/styles/tokens.css?raw'
import { contrastRatio, isHexColor } from '@/utils/contrast'
import { parseTokens, resolveToken, resolveTokens, tokenGroup } from '@/utils/tokens'

const tokens = parseTokens(css)

describe('parseTokens', () => {
  it('reads custom properties and skips comments', () => {
    const parsed = parseTokens(`
      :root {
        /* --ignored: red; */
        --a: #ffffff;
        --b:   var(--a);
      }
    `)

    expect([...parsed.keys()]).toEqual(['--a', '--b'])
    expect(parsed.get('--b')).toBe('var(--a)')
  })

  it('resolves references through several levels', () => {
    const parsed = parseTokens('--a: #000000; --b: var(--a); --c: 2px solid var(--b);')

    expect(resolveToken(parsed, '--c')).toBe('2px solid #000000')
  })

  it('rejects a reference to a token that does not exist', () => {
    const parsed = parseTokens('--a: var(--missing);')

    expect(() => resolveToken(parsed, '--a')).toThrow(/Unknown design token --missing/)
  })

  it('rejects tokens that reference each other in a loop', () => {
    const parsed = parseTokens('--a: var(--b); --b: var(--a);')

    expect(() => resolveToken(parsed, '--a')).toThrow(/loop/)
  })

  it('groups tokens by prefix', () => {
    const parsed = parseTokens('--space-1: 1px; --space-2: 2px; --other: 3px;')

    expect(tokenGroup(parsed, '--space-').map((token) => token.name)).toEqual(['--space-1', '--space-2'])
  })
})

describe('tokens.css', () => {
  it('defines every group the design system promises', () => {
    for (const prefix of [
      '--color-',
      '--surface-',
      '--text',
      '--viz-',
      '--code-',
      '--font-',
      '--font-size-',
      '--space-',
      '--border',
      '--shadow-',
      '--duration-',
    ]) {
      expect(tokenGroup(tokens, prefix).length, `tokens starting with ${prefix}`).toBeGreaterThan(0)
    }
  })

  it('has no broken or circular references', () => {
    expect(() => resolveTokens(tokens)).not.toThrow()
  })

  it('writes every raw palette colour as a 6-digit hex value', () => {
    for (const { name, value } of tokenGroup(tokens, '--color-')) {
      expect(value, name).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it('names four typefaces: display, text, mono and hand', () => {
    for (const name of ['--font-display', '--font-text', '--font-mono', '--font-hand']) {
      expect(tokens.get(name), name).toMatch(/^'[^']+ Variable'/)
    }
  })

  it('gives every visualizer state a fill and a text colour', () => {
    for (const state of ['idle', 'active', 'compare', 'done', 'found', 'discarded']) {
      expect(tokens.has(`--viz-${state}`), `--viz-${state}`).toBe(true)
      expect(tokens.has(`--viz-on-${state}`), `--viz-on-${state}`).toBe(true)
    }
  })
})

describe('contrast pairs', () => {
  it('lists pairs for text and for non-text parts', () => {
    expect(contrastPairs.some((pair) => pair.min === 4.5)).toBe(true)
    expect(contrastPairs.some((pair) => pair.min === 3)).toBe(true)
  })

  it('only refers to tokens that resolve to a hex colour', () => {
    for (const { foreground, background } of contrastPairs) {
      expect(isHexColor(resolveToken(tokens, foreground)), foreground).toBe(true)
      expect(isHexColor(resolveToken(tokens, background)), background).toBe(true)
    }
  })

  // One test per pair, so a failing colour is named in the test report.
  it.each(contrastPairs.map((pair) => [pair.foreground, pair.background, pair.min, pair.use]))(
    '%s on %s reaches %s to 1 (%s)',
    (foreground, background, min) => {
      const ratio = contrastRatio(resolveToken(tokens, foreground), resolveToken(tokens, background))

      expect(ratio).toBeGreaterThanOrEqual(min)
    },
  )

  it('covers every text colour role on at least one surface', () => {
    const covered = new Set(contrastPairs.map((pair) => pair.foreground))
    const textRoles = [...tokens.keys()].filter((name) => /^--text(-|$)/.test(name))

    for (const role of textRoles) expect(covered.has(role), role).toBe(true)
  })

  it('covers every code colour on the code surface and on a marked line', () => {
    const codeColours = [...tokens.keys()].filter(
      (name) => name.startsWith('--code-') && !['--code-surface', '--code-line'].includes(name),
    )

    for (const colour of codeColours) {
      for (const background of ['--code-surface', '--code-line']) {
        const listed = contrastPairs.some(
          (pair) => pair.foreground === colour && pair.background === background,
        )
        expect(listed, `${colour} on ${background}`).toBe(true)
      }
    }
  })
})
