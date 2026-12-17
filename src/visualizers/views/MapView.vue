<script setup>
import { computed } from 'vue'
import { formatValue } from '../trace'

// JavaScript Maps and Sets, drawn as rows: a key and its value for a Map, a
// value alone for a Set, in the order they were added, which is the order
// JavaScript gives them back in. The buckets inside are hidden by JavaScript,
// so they are not drawn.
const props = defineProps({
  /** A step's maps: [{ name, kind: 'map' | 'set', entries: [{ key, value, state }] }]. See trace.js. */
  maps: { type: Array, required: true },
})

const words = { active: 'being looked at', compared: 'being compared', changed: 'just added or changed', found: 'found', done: 'done', removed: 'just deleted' }

function describe(map) {
  const kind = map.kind === 'set' ? 'Set' : 'Map'
  if (map.entries.length === 0) return `The ${kind} ${map.name} is empty.`
  const rows = map.entries.map((entry) => {
    const text = map.kind === 'set' ? formatValue(entry.key) : `${formatValue(entry.key)} maps to ${formatValue(entry.value)}`
    return words[entry.state] ? `${text} (${words[entry.state]})` : text
  })
  return `The ${kind} ${map.name}, ${map.entries.length} ${map.entries.length === 1 ? 'entry' : 'entries'}: ${rows.join('; ')}.`
}

const descriptions = computed(() => props.maps.map(describe))
</script>

<template>
  <div class="maps">
    <div v-for="(map, position) in maps" :key="map.name" class="map">
      <p class="map-name label" aria-hidden="true">{{ map.kind === 'set' ? 'Set' : 'Map' }} {{ map.name }}</p>
      <div class="map-scroll" tabindex="0" role="region" :aria-label="`${map.kind === 'set' ? 'Set' : 'Map'} ${map.name}`">
        <div class="map-picture" role="img" :aria-label="descriptions[position]">
          <p v-if="map.entries.length === 0" class="map-empty mono">empty</p>
          <ol v-else class="rows">
            <li v-for="(entry, index) in map.entries" :key="index" class="row" :class="`is-${entry.state}`">
              <span class="row-key mono">{{ formatValue(entry.key) }}</span>
              <template v-if="map.kind === 'map'">
                <span class="row-arrow" aria-hidden="true">→</span>
                <span class="row-value mono">{{ formatValue(entry.value) }}</span>
              </template>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.maps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
  gap: var(--space-4);
  min-inline-size: 0;
}

.map {
  display: grid;
  gap: var(--space-2);
  align-content: start;
  min-inline-size: 0;
}

.map-name {
  margin: 0;
  color: var(--text-soft);
}

.map-scroll {
  position: relative;
  max-block-size: 22rem;
  overflow: auto;
}

.map-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.map-empty {
  margin: 0;
  padding: var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.rows {
  display: grid;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* margin: 0 undoes the space the site puts between list items, which would push every box after the first down. */
.row {
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.row-key,
.row-value {
  display: grid;
  place-items: center;
  min-inline-size: var(--size-control);
  min-block-size: 2.25rem;
  padding: 0 var(--space-2);
  border: var(--border-light);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-weight: var(--weight-bold);
}

.row-arrow {
  color: var(--text-soft);
  font-weight: var(--weight-bold);
}

.row.is-active > .mono {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.row.is-compared > .mono {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.row.is-changed > .mono,
.row.is-found > .mono {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.row.is-done > .mono {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.row.is-removed > .mono {
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
  text-decoration: line-through;
}
</style>
