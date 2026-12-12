// Counting the extra memory a run is using.
//
// "Extra" means everything the code keeps besides its input: one cell for
// each variable that holds a single value, and one cell for each item of a
// list the code has built. It is counted from the variables a step really
// holds, never typed in by hand.

/** The number of memory cells a value takes: one per item for a list, otherwise one. */
const cellsOf = (value) => (Array.isArray(value) ? value.length : 1)

/** The extra memory cells in use at one step of a trace. */
export function extraCells(step) {
  return step.scopes.reduce(
    (total, scope) => total + scope.variables.reduce((cells, variable) => cells + (variable.value === undefined ? 0 : cellsOf(variable.value)), 0),
    0,
  )
}

/** The extra memory cells in use at every step of a trace, in order. */
export function memoryOverTime(trace) {
  return trace.steps.map(extraCells)
}
