// The illustrations lessons can use, found by key.
//
// A lesson names a figure by its key, such as 'labelled-boxes'. The key is the
// file name: 'labelled-boxes' is src/components/figures/lessons/FigureLabelledBoxes.vue.
// Each figure is fetched only when a lesson that uses it is opened. To add
// one, add the file; nothing needs registering.
import { defineAsyncComponent } from 'vue'

const files = import.meta.glob('./lessons/Figure*.vue')

/** "./lessons/FigureLabelledBoxes.vue" becomes "labelled-boxes". */
const keyOf = (path) =>
  path
    .match(/Figure(\w+)\.vue$/)[1]
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()

const loaders = new Map(Object.entries(files).map(([path, load]) => [keyOf(path), load]))
const components = new Map()

/** Every figure key that exists. */
export const lessonFigureKeys = Object.freeze([...loaders.keys()].sort())

/** The component that draws a figure, or null when there is no figure with that key. */
export function lessonFigure(key) {
  if (!loaders.has(key)) return null
  if (!components.has(key)) components.set(key, defineAsyncComponent(loaders.get(key)))
  return components.get(key)
}
