<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

// A queue. In a line, the items stand front first: they leave at the front
// and join at the back. In a ring, the queue lives in a fixed row of places,
// some filled and some free, and the place after the last is place 0 again,
// which an arrow under the row shows. Named positions (front, back) are
// labels under the places they point at.
const props = defineProps({
  /** A step's queue: { name, ring, capacity, slots, pointers, removed }. See trace.js. */
  queue: { type: Object, required: true },
})

const root = ref(null)
const words = { active: 'being looked at', changed: 'just joined', compared: 'being compared', found: 'found', done: 'done', removed: 'leaving' }
const pointersAt = (index) => props.queue.pointers.filter((pointer) => pointer.index === index)

const description = computed(() => {
  const { name, ring, slots, capacity, removed } = props.queue
  const parts = []
  if (!ring) {
    if (slots.length === 0) parts.push(`The queue ${name} is empty.`)
    else {
      const items = slots.map((slot, place) => {
        const notes = [place === 0 ? 'at the front' : '', place === slots.length - 1 ? 'at the back' : '', words[slot.state] ?? '', ...pointersAt(slot.index).map((pointer) => `${pointer.name} points here`)].filter(Boolean)
        return `${formatValue(slot.value)}${notes.length ? ` (${notes.join(', ')})` : ''}`
      })
      parts.push(`The queue ${name} holds ${slots.length === 1 ? 'one item' : `${slots.length} items`}, front first: ${items.join(', ')}.`)
    }
  } else {
    const filled = slots.filter((slot) => slot.filled).length
    const places = slots.map((slot) => {
      const notes = [words[slot.state] ?? '', ...pointersAt(slot.index).map((pointer) => `${pointer.name} points here`)].filter(Boolean)
      return `place ${slot.index} ${slot.filled ? `holds ${formatValue(slot.value)}` : 'is free'}${notes.length ? ` (${notes.join(', ')})` : ''}`
    })
    parts.push(`The queue ${name} uses a row of ${capacity} places, and ${filled} ${filled === 1 ? 'is' : 'are'} filled: ${places.join('; ')}. After place ${capacity - 1} comes place 0 again.`)
  }
  if (removed) parts.push(`${removed.name}: ${formatValue(removed.value)}, just left the ${removed.from ?? 'front'}.`)
  const named = props.queue.pointers.map((pointer) => pointer.name)
  if (ring && named.length === 0) parts.push('No positions are marked.')
  else if (!ring && named.length > 0) parts.push(`Marked: ${listInWords(named)}.`)
  return parts.join(' ')
})

watch(
  () => props.queue,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.slot.is-changed .slot-box, .left') ?? []) {
      gsap.fromTo(element, { x: element.classList.contains('left') ? 24 : 18, opacity: 0.3 }, { x: 0, opacity: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="queue" :class="{ 'is-ring': queue.ring }">
    <p class="queue-name label">{{ queue.name }}</p>

    <div class="queue-scroll" tabindex="0" role="region" :aria-label="`The queue ${queue.name}`">
      <div class="queue-picture" role="img" :aria-label="description">
        <div v-if="queue.removed" class="left">
          <span class="left-name label">{{ queue.removed.name }}</span>
          <span class="left-box mono">{{ formatValue(queue.removed.value) }}</span>
        </div>

        <div class="queue-row">
          <p v-if="!queue.ring" class="queue-end label" aria-hidden="true">{{ queue.bothEnds ? 'front' : 'front: leave here' }}</p>
          <p v-if="queue.slots.length === 0" class="queue-empty mono">empty: nobody waiting</p>
          <ol v-else class="slots">
            <li v-for="slot in queue.slots" :key="slot.index" class="slot" :class="[`is-${slot.state}`, { 'is-free': !slot.filled }]">
              <span class="slot-box mono">{{ slot.filled ? formatValue(slot.value) : '' }}</span>
              <span v-if="queue.ring" class="slot-index mono">{{ slot.index }}</span>
              <span class="slot-pointers">
                <span v-for="pointer in pointersAt(slot.index)" :key="pointer.name" class="slot-pointer label">{{ pointer.name }}</span>
              </span>
            </li>
          </ol>
          <p v-if="!queue.ring" class="queue-end label" aria-hidden="true">{{ queue.bothEnds ? 'back' : 'back: join here' }}</p>
        </div>

        <div v-if="queue.ring && queue.slots.length > 1" class="wrap" aria-hidden="true"></div>
        <p v-if="queue.ring" class="wrap-note label" aria-hidden="true">after the last place comes place 0</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.queue {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.queue-name {
  margin: 0;
  color: var(--text-soft);
}

.queue-scroll {
  position: relative;
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.queue-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.queue-picture {
  display: grid;
  gap: var(--space-2);
  inline-size: max-content;
}

.queue-row {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;
  gap: var(--space-2);
}

.queue-end {
  margin: 0;
  padding-block-start: var(--space-3);
  max-inline-size: 5rem;
  color: var(--text-soft);
}

.queue-empty {
  margin: 0;
  padding: var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.slots {
  display: flex;
  flex-wrap: nowrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* margin: 0 undoes the space the site puts between list items, which would push every box after the first down. */
.slot {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  min-inline-size: var(--size-control);
}

.slot-box {
  display: grid;
  place-items: center;
  min-inline-size: var(--size-control);
  min-block-size: var(--size-control);
  padding: var(--space-1) var(--space-2);
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.is-free .slot-box {
  border-style: dashed;
  background: transparent;
}

.slot-index {
  color: var(--text-soft);
}

.slot-pointers {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  min-block-size: var(--space-5);
}

.slot-pointer {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  white-space: nowrap;
}

.is-active .slot-box {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-compared .slot-box {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.is-changed .slot-box,
.is-found .slot-box {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-done .slot-box {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.is-removed .slot-box {
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
}

.left {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.left-name {
  color: var(--text-soft);
}

.left-box {
  display: grid;
  place-items: center;
  min-inline-size: var(--size-control);
  min-block-size: var(--size-control);
  border: var(--border);
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

/* The arrow under a ring's row, from the middle of the last place back to the middle of place 0. */
.wrap {
  position: relative;
  block-size: var(--space-4);
  margin-inline: calc(var(--size-control) / 2);
  border: var(--border-thin) solid var(--text-accent);
  border-block-start: none;
}

.wrap::before {
  position: absolute;
  inset-block-start: calc(-1 * var(--space-2));
  inset-inline-start: calc(-1 * var(--space-2) + var(--border-thin) / -2);
  border-inline: var(--space-2) solid transparent;
  border-block-end: var(--space-2) solid var(--text-accent);
  content: '';
}

.wrap-note {
  margin: 0;
  color: var(--text-accent);
}
</style>
