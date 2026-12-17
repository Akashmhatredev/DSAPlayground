// The tree builder: the learner's own binary search tree, and the operations
// that can be done to it, each run for real and counted beside a sorted array
// doing the same job.
import { bstLab } from '../explorers/structureLabs'

export default {
  id: 'bst-lab',
  kind: 'explorer',
  title: bstLab.title,
  component: () => import('../explorers/BstLab.vue'),
  defaults: bstLab.defaults,
  check: (settings) => bstLab.problem(settings),
}
