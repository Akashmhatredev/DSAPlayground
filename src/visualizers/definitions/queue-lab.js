// The queue lab: the learner's own queue, and the operations that can be done
// to it, each run for real and counted beside an array doing the same job.
import { queueLab } from '../explorers/structureLabs'

export default {
  id: 'queue-lab',
  kind: 'explorer',
  title: queueLab.title,
  component: () => import('../explorers/QueueLab.vue'),
  defaults: queueLab.defaults,
  check: (settings) => queueLab.problem(settings),
}
