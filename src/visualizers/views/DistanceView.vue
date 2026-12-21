<script setup>
import { computed } from 'vue'

// A table of the best distance found so far to each node, and the node it
// was reached from: what shortest path algorithms keep. ∞ means no way there
// has been found yet.
const props = defineProps({
  /** A step's distances: { name, heading, via, rows: [{ node, distance, via, state }] }. See trace.js. */
  distances: { type: Object, required: true },
})

const words = { changed: 'just improved', active: 'being looked at', found: 'settled', done: 'settled' }
const shown = (distance) => (distance === Infinity ? '∞' : distance === -Infinity ? '−∞' : String(distance))
const said = (distance) => (distance === Infinity ? 'none yet' : distance === -Infinity ? 'as low as you like' : String(distance))

const description = computed(() => {
  const { name, heading, rows, via } = props.distances
  if (rows.length === 0) return `${name}: no ${heading} is kept yet.`
  const lines = rows.map((row) => {
    const parts = [`${row.node}: ${heading} ${said(row.distance)}`]
    if (via) parts.push(row.via === null ? 'reached from nowhere yet' : `reached from ${row.via}`)
    if (words[row.state]) parts.push(words[row.state])
    return parts.join(', ')
  })
  return `${name}. ${lines.join('; ')}.`
})
</script>

<template>
  <div class="distances">
    <p class="distances-name label" aria-hidden="true">{{ distances.name }}</p>
    <div class="distances-scroll" tabindex="0" role="region" :aria-label="distances.name">
      <div role="img" :aria-label="description">
        <table class="distances-table mono" aria-hidden="true">
          <thead>
            <tr>
              <th scope="col">node</th>
              <th scope="col">{{ distances.heading }}</th>
              <th v-if="distances.via" scope="col">came from</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in distances.rows" :key="row.node" :class="`is-${row.state}`">
              <th scope="row">{{ row.node }}</th>
              <td class="distance">{{ shown(row.distance) }}</td>
              <td v-if="distances.via" class="via">{{ row.via ?? '–' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.distances {
  display: grid;
  gap: var(--space-2);
  align-content: start;
  min-inline-size: 0;
}

.distances-name {
  margin: 0;
  color: var(--text-soft);
}

.distances-scroll {
  overflow-x: auto;
}

.distances-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.distances-table {
  border-collapse: separate;
  border-spacing: var(--space-1);
  margin: calc(-1 * var(--space-1));
}

.distances-table th,
.distances-table td {
  min-inline-size: 2.5rem;
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  text-align: center;
  font-weight: var(--weight-bold);
}

.distances-table thead th {
  border: none;
  background: none;
  color: var(--text-soft);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-medium);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.distances-table tbody th {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

tr.is-changed td {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

tr.is-active td {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

tr.is-found td,
tr.is-done td {
  background: var(--viz-done);
  color: var(--viz-on-done);
}
</style>
