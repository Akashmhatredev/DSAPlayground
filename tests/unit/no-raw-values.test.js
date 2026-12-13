// Enforces the design-system rule that no component hard-codes a colour, a
// font size, a spacing value, a border or a shadow. Those must come from the
// tokens in src/styles/tokens.css through var().
//
// It reads the source of every .vue file, so a new component is covered the
// moment it is added.
import { describe, expect, it } from 'vitest'
import baseCss from '@/styles/base.css?raw'
import layoutCss from '@/styles/layout.css?raw'
import explorerCss from '@/visualizers/explorers/explorer.css?raw'

const components = import.meta.glob('/src/**/*.vue', { query: '?raw', import: 'default', eager: true })

const COLOUR_LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\(/i

// Properties that must be built from tokens, with the plain keywords each may also use.
const rules = [
  {
    kind: 'colour',
    properties: /^(color|background|background-color|border-color|outline-color|fill|stroke|text-decoration-color|caret-color|accent-color)$/,
    keywords: ['currentColor', 'transparent', 'none', 'inherit'],
  },
  {
    kind: 'font size',
    properties: /^font-size$/,
    keywords: ['inherit'],
  },
  {
    kind: 'spacing',
    properties: /^(margin|padding)(-(top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end))?$|^(gap|row-gap|column-gap)$/,
    keywords: ['auto'],
  },
  {
    kind: 'border',
    properties: /^(border|outline)(-(top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end))?(-width)?$/,
    keywords: ['solid', 'dashed', 'none', 'transparent', 'currentColor'],
  },
  {
    kind: 'shadow',
    properties: /^box-shadow$/,
    keywords: ['none', 'inset'],
  },
]

/** What is left of a value once tokens, calc() around tokens, keywords and zeros are removed. */
function leftover(value, keywords) {
  let rest = value.replace(/var\(--[\w-]+\)/g, ' ')

  // calc() may combine tokens with plain numbers: calc(-1 * var(--offset-sm)).
  let previous
  do {
    previous = rest
    rest = rest.replace(/calc\([\s\d.+\-*/%()]*\)/g, ' ')
  } while (rest !== previous)

  for (const keyword of keywords) rest = rest.replace(new RegExp(`\\b${keyword}\\b`, 'g'), ' ')
  return rest.replace(/(^|\s)0(?=\s|$)/g, ' ').trim()
}

function styleBlocks(source) {
  return [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
    .map((block) => block[1].replace(/\/\*[\s\S]*?\*\//g, ''))
    .join('\n')
}

function templateBlock(source) {
  const start = source.indexOf('<template>')
  const end = source.lastIndexOf('</template>')
  return start === -1 ? '' : source.slice(start, end)
}

/** Every "property: value" declaration in a stylesheet, custom properties included. */
function declarations(css) {
  return [...css.matchAll(/(?:^|[;{}\s])(-{0,2}[a-z][\w-]*)\s*:\s*([^;{}]+);/g)].map(([, property, value]) => ({
    property,
    value: value.trim().replace(/\s+/g, ' '),
  }))
}

function violations(source) {
  const found = []
  const css = styleBlocks(source)

  if (COLOUR_LITERAL.test(css)) found.push(`colour literal in <style>: ${css.match(COLOUR_LITERAL)[0]}`)

  for (const { property, value } of declarations(css)) {
    const rule = rules.find((candidate) => candidate.properties.test(property))
    if (!rule) continue
    const rest = leftover(value, rule.keywords)
    if (rest) found.push(`${rule.kind}: "${property}: ${value}" (not from a token: ${rest})`)
  }

  // Colours typed straight into the markup, as an attribute or an inline style.
  const markup = templateBlock(source)
  const inlineColour = markup.match(/\s:?(?:style|fill|stroke|color|background|stop-color)="[^"]*(?:#[0-9a-f]{3,8}\b|rgba?\(|hsla?\()[^"]*"/i)
  if (inlineColour) found.push(`colour literal in <template>: ${inlineColour[0].trim()}`)

  return found
}

describe('the checker itself', () => {
  const wrap = (css, template = '') => `<template>${template}</template>\n<style scoped>\n${css}\n</style>`

  it('accepts values built from tokens', () => {
    const source = wrap(`
      .a {
        color: var(--text);
        background: transparent;
        padding: var(--space-2) 0 var(--space-4);
        margin-inline: auto;
        border: var(--border-thin) dashed var(--line);
        box-shadow: inset var(--border-thick) 0 0 var(--code-marker);
        translate: calc(-1 * var(--offset-sm)) 0;
        margin-top: calc((var(--size-track) - var(--size-thumb)) / 2);
        font-size: var(--font-size-sm);
        fill: currentColor;
        inline-size: 12rem;
      }
    `)

    expect(violations(source)).toEqual([])
  })

  it.each([
    ['a hex colour', '.a { color: #ff0000; }'],
    ['a colour function', '.a { background: rgb(0 0 0 / 50%); }'],
    ['a named colour', '.a { color: red; }'],
    ['a typed font size', '.a { font-size: 14px; }'],
    ['typed padding', '.a { padding: 8px 12px; }'],
    ['a typed gap', '.a { gap: 1rem; }'],
    ['a typed border width', '.a { border: 1px solid var(--line); }'],
    ['a typed shadow', '.a { box-shadow: 4px 4px 0 var(--line); }'],
    ['a typed margin inside calc', '.a { margin-top: calc(var(--space-2) + 3px); }'],
  ])('rejects %s', (label, css) => {
    expect(violations(wrap(css))).not.toEqual([])
  })

  it('rejects a colour typed into the markup', () => {
    expect(violations(wrap('', '<rect fill="#ff0000" />'))).not.toEqual([])
    expect(violations(wrap('', '<p style="color: #ff0000">x</p>'))).not.toEqual([])
  })

  it('does not mistake an in-page link for a colour', () => {
    expect(violations(wrap('', '<a href="#abc">x</a>'))).toEqual([])
  })
})

describe('components', () => {
  const files = Object.entries(components)

  it('finds the component files', () => {
    expect(files.length).toBeGreaterThan(15)
  })

  it.each(files.map(([path, source]) => [path.replace('/src/', ''), source]))(
    '%s takes its colours, sizes, spacing, borders and shadows from tokens',
    (path, source) => {
      expect(violations(source)).toEqual([])
    },
  )
})

describe('global stylesheets', () => {
  it.each([
    ['base.css', baseCss],
    ['layout.css', layoutCss],
    ['explorer.css', explorerCss],
  ])('%s contains no colour literal', (name, css) => {
    // The paper grain is an embedded image, not a colour, so it is set aside first.
    const withoutEmbeddedImages = css.replace(/url\("data:[^"]*"\)/g, '')

    expect(withoutEmbeddedImages).not.toMatch(COLOUR_LITERAL)
  })
})

describe('stylesheets shared by several components', () => {
  it('explorer.css takes its colours, sizes, spacing, borders and shadows from tokens', () => {
    // Checked exactly as the style block of a component is.
    expect(violations(`<style>${explorerCss}</style>`)).toEqual([])
  })
})
