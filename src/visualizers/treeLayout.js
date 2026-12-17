// Where to draw each call in a tree of calls.
//
// Every call that makes no calls of its own takes the next column, from left
// to right, in the order the calls were made. A call that made others sits
// above them, halfway between its first and its last. Each level of calls is
// one row lower. This keeps every call's own calls directly under it, and
// keeps the tree as narrow as its number of last-level calls.
//
// The layout is worked out from the whole run's tree, so that a node never
// moves as the tree grows: a step only shows the nodes that exist by then.

/**
 * nodes: [{ id, parent }] with every parent listed before its children.
 * Returns { places: Map(id -> { column, row }), columns, rows }.
 */
export function layoutTree(nodes) {
  const children = new Map()
  const roots = []
  for (const node of nodes) {
    if (node.parent === null || !children.has(node.parent)) roots.push(node.id)
    else children.get(node.parent).push(node.id)
    children.set(node.id, [])
  }

  const places = new Map()
  let nextColumn = 0
  let rows = 0

  // Walked with a list of jobs rather than by calling itself, so that a very
  // deep tree cannot run out of room.
  const jobs = roots.map((id) => ({ id, row: 0, after: false })).reverse()
  while (jobs.length > 0) {
    const { id, row, after } = jobs.pop()
    const kids = children.get(id)
    rows = Math.max(rows, row + 1)
    if (kids.length === 0) {
      places.set(id, { column: nextColumn, row })
      nextColumn += 1
    } else if (!after) {
      jobs.push({ id, row, after: true })
      for (const kid of [...kids].reverse()) jobs.push({ id: kid, row: row + 1, after: false })
    } else {
      const first = places.get(kids[0]).column
      const last = places.get(kids.at(-1)).column
      places.set(id, { column: (first + last) / 2, row })
    }
  }

  return { places, columns: nextColumn, rows }
}
