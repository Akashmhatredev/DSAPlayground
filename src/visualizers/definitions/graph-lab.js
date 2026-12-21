// The graph lab: the learner's own graph kept as a list of neighbours for
// each node, and the operations that can be done to it, each run for real
// and counted beside a table of 0s and 1s doing the same job.
import { graphLab } from '../explorers/structureLabs'

export default {
  id: 'graph-lab',
  kind: 'explorer',
  title: graphLab.title,
  component: () => import('../explorers/GraphLab.vue'),
  defaults: graphLab.defaults,
  check: (settings) => graphLab.problem(settings),
}
