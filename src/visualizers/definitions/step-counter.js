// The step counter: real code that counts its own steps, for any input size.
import { COUNTER_DEFAULTS, counterProblem } from '../explorers/counterModel'

export default {
  id: 'step-counter',
  kind: 'explorer',
  title: 'Counting steps',
  component: () => import('../explorers/StepCounter.vue'),
  defaults: COUNTER_DEFAULTS,
  check: counterProblem,
}
