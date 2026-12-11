// Colour contrast as defined by WCAG 2.1, used to prove the palette is readable.

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

/** True for a 3- or 6-digit hex colour such as #fa0 or #ffaa00. */
export function isHexColor(value) {
  return typeof value === 'string' && HEX.test(value.trim())
}

/** Splits a hex colour into red, green and blue, each from 0 to 255. */
export function parseHex(value) {
  if (!isHexColor(value)) throw new Error(`Not a hex colour: ${value}`)
  let digits = value.trim().slice(1)
  if (digits.length === 3) digits = [...digits].map((digit) => digit + digit).join('')
  const number = Number.parseInt(digits, 16)
  return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 }
}

/**
 * How bright a colour looks, from 0 (black) to 1 (white). The eye is most
 * sensitive to green and least to blue, hence the uneven weights.
 */
export function relativeLuminance(hex) {
  const { r, g, b } = parseHex(hex)
  const [red, green, blue] = [r, g, b].map((channel) => {
    const share = channel / 255
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** Contrast between two colours, from 1 (identical) to 21 (black on white). */
export function contrastRatio(first, second) {
  const lighter = Math.max(relativeLuminance(first), relativeLuminance(second))
  const darker = Math.min(relativeLuminance(first), relativeLuminance(second))
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * The WCAG grade a ratio earns for normal-size text:
 * AAA from 7, AA from 4.5, "AA large" from 3 (large text and UI parts only).
 */
export function contrastGrade(ratio) {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA large'
  return 'fail'
}
