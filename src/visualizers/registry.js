// The visualizers that exist, found by id.
//
// A lesson names a visualizer by its id, such as 'sum-loop'. The id is the
// file name: 'sum-loop' is src/visualizers/definitions/sum-loop.js. Each one
// is fetched only when a lesson that uses it is opened. To add a visualizer,
// add its file; nothing needs registering.
//
// A DEFINITION is the default export of such a file:
//
//   id          the file name
//   title       what the visualizer shows, in a few words
//   views       which pictures to draw: 'array', 'variables' or both
//   inputs      [FIELD]  what the learner may change (see inputs.js)
//   presets     [{ label, input }]  ready-made inputs worth trying
//   random()    an input chosen at random, within the rules
//   complexity  { time, space }  how the work and the memory grow, in plain words
//   trace(input)  runs the real algorithm on the input and returns the trace
//
// That is a visualizer that records a run and plays it back. The other kind
// is an EXPLORER: something to adjust and watch, such as a chart with a
// slider. Its definition is:
//
//   id          the file name
//   kind        'explorer'
//   title       what it shows, in a few words
//   component   () => import(...)  the Vue component, fetched when needed. It
//               is given `title`, `settings` and `editable`, and says
//               `finished` once the learner has tried it.
//   defaults    the settings it starts from: { name: value }
//   check(settings)  why a lesson's settings are not valid, or null
//
// In a lesson's demonstration an explorer is shown with its settings fixed
// and one control to move. In the experiment every control is unlocked.
const files = import.meta.glob('./definitions/*.js')

const idOf = (path) => path.match(/([^/]+)\.js$/)[1]
const loaders = new Map(Object.entries(files).map(([path, load]) => [idOf(path), load]))

/** Every visualizer id that exists. */
export const visualizerIds = Object.freeze([...loaders.keys()].sort())

/** True for a definition of the adjustable kind. */
export const isExplorer = (definition) => definition?.kind === 'explorer'

/** Fetches a visualizer's definition. Resolves to null when there is no visualizer with that id. */
export async function loadVisualizer(id) {
  const load = loaders.get(id)
  return load ? (await load()).default : null
}
