// Two sorts side by side on the same array, kept in step by the work they do.
import { COMPARE_DEFAULTS, compareProblem } from '../explorers/compareModel'

export default {
  id: 'sort-compare',
  kind: 'explorer',
  title: 'Two sorts, one array',
  component: () => import('../explorers/SortCompare.vue'),
  defaults: COMPARE_DEFAULTS,
  check: compareProblem,
}
