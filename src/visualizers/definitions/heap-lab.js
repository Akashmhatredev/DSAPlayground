// The heap lab: the learner's own heap, and the operations that can be done to
// it, each run for real and counted beside an array in no order doing the
// same job.
import { heapLab } from '../explorers/structureLabs'

export default {
  id: 'heap-lab',
  kind: 'explorer',
  title: heapLab.title,
  component: () => import('../explorers/HeapLab.vue'),
  defaults: heapLab.defaults,
  check: (settings) => heapLab.problem(settings),
}
