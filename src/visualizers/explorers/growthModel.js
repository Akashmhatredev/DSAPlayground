// The numbers behind the growth explorer. Pure functions: the component only
// draws what these return.
import { axisTop } from '@/utils/chart'
import { GROWTH_IDS, GROWTH_RATES, describeDuration, stepsFor } from '@/utils/growth'

export const SIZE_MIN = 2
export const SIZE_MAX = 30
export const SCALES = ['linear', 'log']

/** The settings the explorer starts from. */
export const GROWTH_DEFAULTS = Object.freeze({
  size: 10,
  curves: ['constant', 'logarithmic', 'linear', 'linearithmic', 'quadratic'],
  scale: 'linear',
})

/** Why a lesson's settings are not valid, or null when they are. */
export function growthProblem(settings) {
  const { size, curves, scale } = { ...GROWTH_DEFAULTS, ...settings }
  const unknown = Object.keys(settings ?? {}).find((name) => !(name in GROWTH_DEFAULTS))
  if (unknown) return `"${unknown}" is not a setting of this explorer`
  if (!Number.isInteger(size) || size < SIZE_MIN || size > SIZE_MAX) return `"size" must be a whole number from ${SIZE_MIN} to ${SIZE_MAX}`
  if (!Array.isArray(curves) || curves.length === 0) return '"curves" must name at least one growth rate'
  const stranger = curves.find((id) => !GROWTH_IDS.includes(id))
  if (stranger) return `"${stranger}" is not a growth rate`
  if (!SCALES.includes(scale)) return `"scale" must be one of: ${SCALES.join(', ')}`
  return null
}

// The growth rates that stay small enough to share an ordinary chart. The two
// after them, 2ⁿ and n!, outgrow any chart that is drawn to fit the others.
const TAME = ['constant', 'logarithmic', 'linear', 'linearithmic', 'quadratic']

/**
 * Everything the chart and the tables need for one group of settings.
 *
 * On the ordinary scale the chart is made tall enough for the slower growth
 * rates that are switched on, and at least as tall as the input size. A
 * faster curve that goes higher is cut off at the top, and `cut` lists it so
 * that the page can say so. When only the two fastest rates are switched on
 * there is nothing slower to protect, so they are drawn whole. On the tenfold
 * scale everything fits and nothing is cut.
 */
export function growthChart({ size, curves, scale }) {
  const shown = GROWTH_RATES.filter((rate) => curves.includes(rate.id))
  const sizes = Array.from({ length: size }, (unused, index) => index + 1)

  const tallest = Math.max(...shown.map((rate) => rate.steps(size)))
  const tame = shown.filter((rate) => TAME.includes(rate.id))
  const fitted = tame.length > 0 ? Math.max(size, ...tame.map((rate) => rate.steps(size))) : tallest
  const yMax = scale === 'log' ? Math.max(tallest, 10) : Math.min(fitted, Math.max(tallest, 1))
  const top = axisTop(yMax, scale)

  return {
    yMax,
    top,
    series: shown.map((rate) => ({
      id: rate.id,
      label: rate.name,
      short: rate.formula,
      color: `--growth-${rate.id}`,
      points: sizes.map((n) => ({ x: n, y: rate.steps(n) })),
    })),
    // The curves that leave through the top, each with the first size at which it is above the chart.
    cut: shown
      .filter((rate) => rate.steps(size) > top)
      .map((rate) => ({ id: rate.id, name: rate.name, formula: rate.formula, from: sizes.find((n) => rate.steps(n) > top), steps: stepsFor(rate, size) })),
    // The table for the chosen size: how many steps, and what that would feel like.
    rows: shown.map((rate) => ({
      id: rate.id,
      name: rate.name,
      formula: rate.formula,
      plain: rate.plain,
      steps: stepsFor(rate, size),
      time: describeDuration(rate.exact ? rate.exact(size) : rate.steps(size)),
    })),
    // Every number in the chart: one row for each size.
    table: sizes.map((n) => ({ n, values: shown.map((rate) => stepsFor(rate, n)) })),
    columns: shown.map((rate) => ({ id: rate.id, name: rate.name, formula: rate.formula })),
  }
}

/** The chart in words, for someone who cannot see it. */
export function describeGrowth({ size, scale }, chart) {
  const lines = chart.rows.map((row) => `${row.name} (${row.formula}): ${row.steps}`).join('; ')
  const cut = chart.cut.length > 0 ? ` Cut off at the top of the chart: ${chart.cut.map((entry) => entry.name).join(' and ')}.` : ''
  return `Steps taken as the input grows from 1 to ${size}, on ${scale === 'log' ? 'a tenfold' : 'an ordinary'} scale. At ${size} items: ${lines}.${cut}`
}
