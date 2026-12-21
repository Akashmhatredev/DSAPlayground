<script setup>
import { computed } from 'vue'

// A priority queue, drawn as a row of cards in the order they will come out:
// the smallest priority first. The code keeps them in a min-heap; the order
// here is worked out by taking them out of a copy of that heap, so it is
// exactly the order the code will take them in.
const props = defineProps({
  /** A step's priority queue: { name, entries: [{ priority, item, state }], taken }. See trace.js. */
  pq: { type: Object, required: true },
})

const itemText = (item) => (Array.isArray(item) ? item.join(' ') : String(item))

const description = computed(() => {
  const { name, entries, taken } = props.pq
  const parts = []
  if (taken) parts.push(`Just taken out: ${itemText(taken.item)}, priority ${taken.priority}.`)
  if (entries.length === 0) parts.push(`${name} is empty: nothing is waiting to come out.`)
  else parts.push(`${name}, in the order they will come out: ${entries.map((entry) => `${itemText(entry.item)} with priority ${entry.priority}${entry.state === 'changed' ? ' (just added)' : ''}`).join('; ')}.`)
  return parts.join(' ')
})
</script>

<template>
  <div class="pq">
    <p class="pq-name label" aria-hidden="true">{{ pq.name }}: smallest first</p>
    <div class="pq-scroll" tabindex="0" role="region" :aria-label="pq.name">
      <div class="pq-picture" role="img" :aria-label="description">
        <div v-if="pq.taken" class="pq-taken" aria-hidden="true">
          <span class="label pq-taken-label">taken</span>
          <span class="card is-taken mono">
            <span class="card-item">{{ itemText(pq.taken.item) }}</span>
            <span class="card-priority">{{ pq.taken.priority }}</span>
          </span>
        </div>
        <p v-if="pq.entries.length === 0" class="pq-empty mono" aria-hidden="true">empty</p>
        <ol v-else class="cards" aria-hidden="true">
          <li v-for="entry in pq.entries" :key="entry.index" class="card mono" :class="`is-${entry.state}`">
            <span class="card-item">{{ itemText(entry.item) }}</span>
            <span class="card-priority">{{ entry.priority }}</span>
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pq {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.pq-name {
  margin: 0;
  color: var(--text-soft);
}

.pq-scroll {
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.pq-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.pq-picture {
  display: flex;
  align-items: flex-end;
  gap: var(--space-4);
  inline-size: max-content;
}

.pq-taken {
  display: grid;
  gap: var(--space-1);
  justify-items: start;
  padding-inline-end: var(--space-4);
  border-inline-end: var(--border-dashed);
}

.pq-taken-label {
  color: var(--text-soft);
}

.pq-empty {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.cards {
  display: flex;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* margin: 0 undoes the space the site puts between list items. */
.card {
  margin: 0;
  display: grid;
  min-inline-size: 3rem;
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  text-align: center;
}

.card-item {
  padding: var(--space-1) var(--space-2);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.card-priority {
  padding: 0 var(--space-2);
  border-block-start: var(--border-light);
  background: var(--surface-page);
  font-size: var(--font-size-sm);
}

.card:first-child {
  box-shadow: var(--shadow-sm);
}

.card.is-changed {
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.card.is-taken {
  background: var(--viz-active);
  color: var(--viz-on-active);
}
</style>
