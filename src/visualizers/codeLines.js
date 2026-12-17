// Finding lines in the code a visualizer shows.
//
// A tracer says which line has just run by its number. Counting lines by hand
// is easy to get wrong when the code changes, so tracers whose code is long
// look lines up by a piece of their text instead.

/**
 * A function that gives the number (from 1) of the first line of `code`
 * containing `text`, at or after line `from`. It throws when there is none,
 * so a tracer pointing at a line that is not there fails its tests at once.
 */
export function lineFinder(code) {
  const lines = code.split('\n')
  return (text, from = 1) => {
    const index = lines.findIndex((line, position) => position >= from - 1 && line.includes(text))
    if (index === -1) throw new Error(`No line contains "${text}" from line ${from} on.`)
    return index + 1
  }
}
