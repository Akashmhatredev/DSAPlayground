// The array lab: the learner's own array, and the operations that can be done
// to it, each one run for real and its steps counted.
import { LAB_DEFAULTS, labProblem } from '../explorers/labModel'

export default {
  id: 'array-lab',
  kind: 'explorer',
  title: 'The array lab',
  component: () => import('../explorers/ArrayLab.vue'),
  defaults: LAB_DEFAULTS,
  check: labProblem,
}
