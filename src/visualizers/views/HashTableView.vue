<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

// Hash tables, drawn as their buckets, one row each, numbered from 0. With
// chaining a bucket holds a chain of entries; with probing it holds at most
// one entry, or a marker left by a deletion. The working of the hash for the
// key in hand is written out above the buckets, so the bucket a key goes to
// can be checked by hand. A table that is growing is drawn beside its old one.
const props = defineProps({
  /** A step's tables: [{ name, method, size, buckets, working, count }]. See trace.js. */
  tables: { type: Array, required: true },
})

const root = ref(null)
const entryWords = { active: 'being looked at', compared: 'compared', changed: 'just put in', found: 'found', done: 'done', removed: 'just deleted' }
const bucketWords = { active: 'being looked at', compared: 'already looked at in this search', found: 'where the key was found' }
// A table that keeps keys alone, with no values, shows just the key.
const entryText = (entry) => (entry.tombstone ? 'deleted' : entry.value === null ? entry.key : `${entry.key}: ${formatValue(entry.value)}`)

function describe(table) {
  const parts = [`${table.name}: ${table.size} ${table.size === 1 ? 'bucket' : 'buckets'}, ${table.count} ${table.count === 1 ? 'key' : 'keys'}.`]
  if (table.working) parts.push(`Working out the bucket for ${table.working.key}: ${table.working.text}`)
  const rows = table.buckets.map((bucket) => {
    const state = bucketWords[bucket.state] ? ` (${bucketWords[bucket.state]})` : ''
    if (bucket.entries.length === 0) return `bucket ${bucket.index}${state} is empty`
    const entries = bucket.entries.map((entry) => {
      const notes = entryWords[entry.state] ? `, ${entryWords[entry.state]}` : ''
      if (entry.tombstone) return `a marker left by a deletion${notes}`
      return entry.value === null ? `${entry.key}${notes}` : `${entry.key} with ${formatValue(entry.value)}${notes}`
    })
    return `bucket ${bucket.index}${state} holds ${entries.join(', then ')}`
  })
  parts.push(`${rows.join('; ')}.`)
  return parts.join(' ')
}

const descriptions = computed(() => props.tables.map(describe))

watch(
  () => props.tables,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.entry.is-changed, .bucket.is-active .bucket-index') ?? []) {
      gsap.fromTo(element, { scale: 1.15 }, { scale: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="tables">
    <div v-for="(table, position) in tables" :key="table.name" class="table">
      <p class="table-head" aria-hidden="true">
        <span class="table-name label">{{ table.name }}</span>
        {{ ' ' }}
        <span class="table-count mono">{{ table.count }} {{ table.count === 1 ? 'key' : 'keys' }} in {{ table.size }} {{ table.size === 1 ? 'bucket' : 'buckets' }}</span>
      </p>

      <div class="table-scroll" tabindex="0" role="region" :aria-label="table.name">
        <div class="table-picture" role="img" :aria-label="descriptions[position]">
          <p v-if="table.working" class="working mono">
            <span class="working-key">{{ table.working.key }}</span>
            {{ ' ' }}
            <span>{{ table.working.text }}</span>
          </p>

          <ol class="buckets" :class="`is-${table.method}`">
            <li v-for="bucket in table.buckets" :key="bucket.index" class="bucket" :class="`is-${bucket.state}`">
              <span class="bucket-index mono">{{ bucket.index }}</span>
              <span v-if="bucket.entries.length === 0" class="bucket-empty mono">empty</span>
              <template v-for="(entry, place) in bucket.entries" :key="place">
                <span v-if="place > 0" class="chain-link" aria-hidden="true">→</span>
                <span class="entry mono" :class="[`is-${entry.state}`, { 'is-tombstone': entry.tombstone }]">{{ entryText(entry) }}</span>
              </template>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tables {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
  gap: var(--space-4);
  min-inline-size: 0;
}

.table {
  display: grid;
  gap: var(--space-2);
  align-content: start;
  min-inline-size: 0;
}

.table-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2);
  margin: 0;
}

.table-name,
.table-count {
  color: var(--text-soft);
}

.table-count {
  font-size: var(--font-size-sm);
}

.table-scroll {
  position: relative;
  max-block-size: 30rem;
  overflow: auto;
  padding-block-end: var(--space-1);
}

.table-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.table-picture {
  display: grid;
  gap: var(--space-3);
  inline-size: max-content;
  min-inline-size: 100%;
}

.working {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border-light);
  background: var(--highlight);
  font-size: var(--font-size-sm);
}

.working-key {
  font-weight: var(--weight-bold);
}

.buckets {
  display: grid;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* margin: 0 undoes the space the site puts between list items, which would push every box after the first down. */
.bucket {
  margin: 0;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--size-control);
}

.bucket-index {
  display: grid;
  place-items: center;
  flex: none;
  inline-size: 2.5rem;
  block-size: var(--size-control);
  border: var(--border);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  font-weight: var(--weight-bold);
}

.bucket.is-active .bucket-index {
  box-shadow: var(--shadow-sm);
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.bucket.is-compared .bucket-index {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.bucket.is-found .bucket-index {
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.bucket-empty {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.chain-link {
  color: var(--text-soft);
  font-weight: var(--weight-bold);
}

.entry {
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  white-space: nowrap;
}

.entry.is-active {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.entry.is-compared {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.entry.is-changed,
.entry.is-found {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.entry.is-done {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.entry.is-removed {
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
  text-decoration: line-through;
}

/* A deletion marker: a place that held a key, kept so that searches go on past it. */
.entry.is-tombstone {
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
}
</style>
