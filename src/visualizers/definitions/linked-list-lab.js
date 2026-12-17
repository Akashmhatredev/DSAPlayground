// The linked list lab: the learner's own linked list, and the operations that can be done
// to it, each run for real and counted beside an array doing the same job.
import { linkedListLab } from '../explorers/structureLabs'

export default {
  id: 'linked-list-lab',
  kind: 'explorer',
  title: linkedListLab.title,
  component: () => import('../explorers/LinkedListLab.vue'),
  defaults: linkedListLab.defaults,
  check: (settings) => linkedListLab.problem(settings),
}
