<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

// A stack, drawn as a pile with the top at the top. Only the top can be
// reached, so only the top is marked. A value just taken off is drawn beside
// the pile. The numbers on the right are the positions in the array that
// holds the stack: the top is the end of the array.
const props = defineProps({
  /** A step's stack: { name, cells: [{ index, value, state }], removed }. See trace.js. */
  stack: { type: Object, required: true },
})

const root = ref(null)
const words = { active: 'being looked at', changed: 'just put on', compared: 'being compared', found: 'found', done: 'done', removed: 'taken off' }
const topFirst = computed(() => [...props.stack.cells].reverse())

const description = computed(() => {
  const { name, cells, removed } = props.stack
  const parts = []
  if (cells.length === 0) parts.push(`The stack ${name} is empty.`)
  else {
    const items = topFirst.value.map((cell, place) => {
      const notes = [place === 0 ? 'the top' : '', words[cell.state] ?? ''].filter(Boolean)
      return `${formatValue(cell.value)}${notes.length ? ` (${notes.join(', ')})` : ''}`
    })
    parts.push(`The stack ${name} holds ${cells.length === 1 ? 'one item' : `${cells.length} items`}, from the top down: ${items.join(', ')}.`)
  }
  if (removed) parts.push(`${removed.name}: ${formatValue(removed.value)}, just taken off the top.`)
  return parts.join(' ')
})

// A value put on drops onto the pile; a value taken off lifts away.
watch(
  () => props.stack,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    const added = root.value?.querySelector('.plate.is-changed')
    if (added) gsap.fromTo(added, { y: -24, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
    const taken = root.value?.querySelector('.taken')
    if (taken) gsap.fromTo(taken, { y: 24, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="stack">
    <p class="stack-name label">{{ stack.name }}</p>
    <div class="stack-scroll" tabindex="0" role="region" :aria-label="`The stack ${stack.name}`">
      <div class="stack-picture" role="img" :aria-label="description">
        <div class="stack-pile">
          <p v-if="stack.cells.length === 0" class="stack-empty mono">empty: nothing on the stack</p>
          <ol v-else class="plates">
            <li v-for="(cell, place) in topFirst" :key="cell.index" class="plate" :class="`is-${cell.state}`">
              <span class="plate-top label">{{ place === 0 ? 'top' : '' }}</span>
              <span class="plate-box mono">{{ formatValue(cell.value) }}</span>
              <span class="plate-index mono">{{ cell.index }}</span>
            </li>
          </ol>
          <p class="stack-ground"><span class="stack-ground-line label">bottom</span></p>
        </div>
        <div v-if="stack.removed" class="taken">
          <span class="taken-name label">{{ stack.removed.name }}</span>
          <span class="taken-box mono">{{ formatValue(stack.removed.value) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.stack-name {
  margin: 0;
  color: var(--text-soft);
}

.stack-scroll {
  position: relative;
  max-block-size: 26rem;
  overflow: auto;
}

.stack-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.stack-picture {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-4);
}

.stack-pile {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 11rem;
}

.stack-empty {
  margin: 0;
  padding: var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.plates {
  display: grid;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* margin: 0 undoes the space the site puts between list items, which would push every box after the first down. */
.plate {
  margin: 0;
  display: grid;
  grid-template-columns: 3rem minmax(5rem, 1fr) 2rem;
  align-items: center;
  gap: var(--space-2);
}

.plate-top {
  color: var(--text-accent);
  text-align: end;
}

.plate-box {
  display: grid;
  place-items: center;
  min-block-size: var(--size-control);
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.plate-index {
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}

.is-active .plate-box {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-compared .plate-box {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.is-changed .plate-box,
.is-found .plate-box {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-done .plate-box {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

/* The ground under the pile, in the same columns as the plates, so it lines up under them. */
.stack-ground {
  display: grid;
  grid-template-columns: 3rem minmax(5rem, 1fr) 2rem;
  gap: var(--space-2);
  margin: 0;
}

.stack-ground-line {
  grid-column: 2;
  padding-block-start: var(--space-1);
  border-block-start: var(--border-heavy);
  color: var(--text-soft);
  text-align: center;
}

.taken {
  display: grid;
  gap: var(--space-1);
  justify-items: center;
}

.taken-name {
  color: var(--text-soft);
}

.taken-box {
  display: grid;
  place-items: center;
  min-inline-size: 4rem;
  min-block-size: var(--size-control);
  border: var(--border);
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}
</style>
