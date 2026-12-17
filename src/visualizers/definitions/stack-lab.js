// The stack lab: the learner's own stack, and the operations that can be done
// to it, each run for real and counted beside an array doing the same job.
import { stackLab } from '../explorers/structureLabs'

export default {
  id: 'stack-lab',
  kind: 'explorer',
  title: stackLab.title,
  component: () => import('../explorers/StackLab.vue'),
  defaults: stackLab.defaults,
  check: (settings) => stackLab.problem(settings),
}
