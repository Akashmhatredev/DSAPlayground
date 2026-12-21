// Where to draw each node of a graph.
//
// The nodes start evenly round a circle, in alphabetical order, then settle
// the way a spring model does: every two nodes push each other away, and a
// link pulls its two ends together. The run is a fixed number of rounds from
// a fixed start, so the same graph is always drawn the same way, and a step
// of a visualizer never moves a node. Last, the drawing is stretched to fill
// the box and any two nodes still too close are pushed apart.

const ROUNDS = 300

/**
 * nodes: [id], links: [[from, to, ...]]. Returns Map(id -> { x, y }) inside
 * a box of width × height, keeping `pad` clear at every side.
 */
export function layoutGraph(nodes, links, { width = 340, height = 240, pad = 30, gap = 52 } = {}) {
  const places = new Map()
  const count = nodes.length
  if (count === 0) return places
  if (count === 1) {
    places.set(nodes[0], { x: width / 2, y: height / 2 })
    return places
  }

  const index = new Map(nodes.map((id, position) => [id, position]))
  // On the unit circle, the first node at the top, going clockwise.
  const points = nodes.map((id, position) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * position) / count
    return { x: Math.cos(angle), y: Math.sin(angle) }
  })
  const pairs = []
  const seen = new Set()
  for (const [from, to] of links) {
    const a = index.get(from)
    const b = index.get(to)
    if (a === undefined || b === undefined || a === b) continue
    const key = a < b ? `${a} ${b}` : `${b} ${a}`
    if (seen.has(key)) continue
    seen.add(key)
    pairs.push([a, b])
  }

  // The spring model of Fruchterman and Reingold, on a square of side 2.
  const ideal = Math.sqrt(4 / count)
  for (let round = 0; round < ROUNDS; round += 1) {
    const moves = points.map(() => ({ x: 0, y: 0 }))
    for (let a = 0; a < count; a += 1) {
      for (let b = a + 1; b < count; b += 1) {
        const dx = points[a].x - points[b].x
        const dy = points[a].y - points[b].y
        const distance = Math.max(Math.hypot(dx, dy), 0.01)
        const push = (ideal * ideal) / distance
        moves[a].x += (dx / distance) * push
        moves[a].y += (dy / distance) * push
        moves[b].x -= (dx / distance) * push
        moves[b].y -= (dy / distance) * push
      }
    }
    for (const [a, b] of pairs) {
      const dx = points[a].x - points[b].x
      const dy = points[a].y - points[b].y
      const distance = Math.max(Math.hypot(dx, dy), 0.01)
      const pull = (distance * distance) / ideal
      moves[a].x -= (dx / distance) * pull
      moves[a].y -= (dy / distance) * pull
      moves[b].x += (dx / distance) * pull
      moves[b].y += (dy / distance) * pull
    }
    // Each node moves at most `heat`, which cools to nothing by the last round.
    const heat = 0.12 * (1 - round / ROUNDS)
    for (const [position, move] of moves.entries()) {
      const length = Math.hypot(move.x, move.y)
      if (length === 0) continue
      points[position].x += (move.x / length) * Math.min(length, heat)
      points[position].y += (move.y / length) * Math.min(length, heat)
    }
  }

  // Stretch to the box; a drawing that is a straight line keeps to the middle across it.
  const fit = (values, size) => {
    const low = Math.min(...values)
    const high = Math.max(...values)
    const room = size - 2 * pad
    if (high - low < 1e-6) return values.map(() => size / 2)
    return values.map((value) => pad + ((value - low) / (high - low)) * room)
  }
  const xs = fit(
    points.map((point) => point.x),
    width,
  )
  const ys = fit(
    points.map((point) => point.y),
    height,
  )
  const placed = nodes.map((id, position) => ({ x: xs[position], y: ys[position] }))

  // Push apart any two nodes closer than `gap`, staying inside the box.
  for (let round = 0; round < 40; round += 1) {
    let moved = false
    for (let a = 0; a < count; a += 1) {
      for (let b = a + 1; b < count; b += 1) {
        const dx = placed[a].x - placed[b].x
        const dy = placed[a].y - placed[b].y
        const distance = Math.hypot(dx, dy)
        if (distance >= gap) continue
        moved = true
        const [ux, uy] = distance < 1e-6 ? [1, 0] : [dx / distance, dy / distance]
        const shift = (gap - distance) / 2 + 0.5
        placed[a].x += ux * shift
        placed[a].y += uy * shift
        placed[b].x -= ux * shift
        placed[b].y -= uy * shift
      }
    }
    for (const point of placed) {
      point.x = Math.min(width - pad, Math.max(pad, point.x))
      point.y = Math.min(height - pad, Math.max(pad, point.y))
    }
    if (!moved) break
  }

  nodes.forEach((id, position) => places.set(id, { x: Math.round(placed[position].x * 10) / 10, y: Math.round(placed[position].y * 10) / 10 }))
  return places
}
