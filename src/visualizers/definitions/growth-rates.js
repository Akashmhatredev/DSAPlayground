// The growth explorer: the common growth rates drawn on one chart.
import { GROWTH_DEFAULTS, growthProblem } from '../explorers/growthModel'

export default {
  id: 'growth-rates',
  kind: 'explorer',
  title: 'How fast the work grows',
  component: () => import('../explorers/GrowthExplorer.vue'),
  defaults: GROWTH_DEFAULTS,
  check: growthProblem,
}
