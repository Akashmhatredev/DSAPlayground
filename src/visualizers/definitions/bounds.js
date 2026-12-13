// The bounds explorer: does a step count stay under, over or between
// multiples of a simpler function, from some point on?
import { BOUNDS_DEFAULTS, boundsProblem } from '../explorers/boundsModel'

export default {
  id: 'bounds',
  kind: 'explorer',
  title: 'Ceilings and floors',
  component: () => import('../explorers/BoundsExplorer.vue'),
  defaults: BOUNDS_DEFAULTS,
  check: boundsProblem,
}
