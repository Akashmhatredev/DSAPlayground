// Reads design tokens out of the text of tokens.css, so the styleguide page and
// the contrast test describe the stylesheet that actually ships.

const COMMENT = /\/\*[\s\S]*?\*\//g
const DECLARATION = /(--[\w-]+)\s*:\s*([^;{}]+);/g
const REFERENCE = /var\(\s*(--[\w-]+)\s*\)/g

/**
 * Every custom property declared in the stylesheet, in source order.
 * Values are returned as written, so references such as var(--color-ink) are
 * still references.
 * @returns {Map<string, string>}
 */
export function parseTokens(css) {
  const tokens = new Map()
  for (const [, name, value] of css.replace(COMMENT, '').matchAll(DECLARATION)) {
    tokens.set(name, value.trim().replace(/\s+/g, ' '))
  }
  return tokens
}

/**
 * The final value of one token, with every var() reference replaced by what it
 * points at. Throws on an unknown token or a reference loop, because either
 * one means the stylesheet is broken.
 */
export function resolveToken(tokens, name, trail = []) {
  if (!tokens.has(name)) {
    const from = trail.length ? ` (referenced from ${trail.at(-1)})` : ''
    throw new Error(`Unknown design token ${name}${from}`)
  }
  if (trail.includes(name)) {
    throw new Error(`Design tokens reference each other in a loop: ${[...trail, name].join(' -> ')}`)
  }
  return tokens
    .get(name)
    .replace(REFERENCE, (match, reference) => resolveToken(tokens, reference, [...trail, name]))
}

/** All tokens with their references resolved. */
export function resolveTokens(tokens) {
  return new Map([...tokens.keys()].map((name) => [name, resolveToken(tokens, name)]))
}

/** The tokens whose names start with a prefix, as { name, value, resolved } rows. */
export function tokenGroup(tokens, prefix) {
  return [...tokens.keys()]
    .filter((name) => name.startsWith(prefix))
    .map((name) => ({ name, value: tokens.get(name), resolved: resolveToken(tokens, name) }))
}
