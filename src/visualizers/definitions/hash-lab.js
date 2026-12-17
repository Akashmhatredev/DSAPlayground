// The hash table lab: the learner's own hash table, and the operations that can be done
// to it, each run for real and counted beside an array doing the same job.
import { hashLab } from '../explorers/structureLabs'

export default {
  id: 'hash-lab',
  kind: 'explorer',
  title: hashLab.title,
  component: () => import('../explorers/HashLab.vue'),
  defaults: hashLab.defaults,
  check: (settings) => hashLab.problem(settings),
}
