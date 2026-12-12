<script setup>
import gsap from 'gsap'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate } from '../motion'
import { formatValue } from '../trace'

const props = defineProps({
  /** A step's array: { name, cells: [{ index, value, state }], pointers: [{ name, index }] }. */
  array: { type: Object, required: true },
})

const root = ref(null)

// What each state is called when the picture is put into words.
const words = { active: 'being looked at', compared: 'being compared', changed: 'just changed', done: 'done' }

// The picture is one image to a screen reader. This says everything it shows.
const description = computed(() => {
  const { name, cells, pointers } = props.array
  if (cells.length === 0) return `The list ${name} is empty.`

  const items = cells.map((cell) => {
    const notes = [words[cell.state], ...pointers.filter((pointer) => pointer.index === cell.index).map((pointer) => `${pointer.name} points here`)]
    const extra = notes.filter(Boolean).join(', ')
    return `position ${cell.index} holds ${formatValue(cell.value)}${extra ? ` (${extra})` : ''}`
  })
  return `The list ${name}: ${items.join('; ')}.`
})

const pointersAt = (index) => props.array.pointers.filter((pointer) => pointer.index === index)

// Movement between steps. It is worked out from the step alone: a cell that
// has just changed or come into view pops, and a pointer slides from the cell
// it was under to the cell it is under now.
let before = new Map()

function pointerPositions() {
  const positions = new Map()
  for (const element of root.value?.querySelectorAll('[data-pointer]') ?? []) {
    positions.set(element.dataset.pointer, element.getBoundingClientRect().left)
  }
  return positions
}

watch(
  () => props.array,
  async () => {
    if (!canAnimate()) return
    const from = before
    await nextTick()
    if (!root.value) return

    for (const element of root.value.querySelectorAll('.cell.is-changed .cell-box, .cell.is-active .cell-box')) {
      gsap.fromTo(element, { scale: 1.18 }, { scale: 1, duration: 0.32, ease: 'steps(4)', overwrite: true })
    }

    const now = pointerPositions()
    for (const element of root.value.querySelectorAll('[data-pointer]')) {
      const was = from.get(element.dataset.pointer)
      const is = now.get(element.dataset.pointer)
      if (was !== undefined && was !== is) gsap.fromTo(element, { x: was - is }, { x: 0, duration: 0.32, ease: 'steps(5)', overwrite: true })
    }
    before = now
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) gsap.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="array">
    <p class="array-name label">{{ array.name }}</p>

    <div class="array-picture" role="img" :aria-label="description">
      <p v-if="array.cells.length === 0" class="array-empty mono">empty: no items</p>

      <ol v-else class="cells">
        <li v-for="cell in array.cells" :key="cell.index" class="cell" :class="`is-${cell.state}`">
          <span class="cell-box">{{ formatValue(cell.value) }}</span>
          <span class="cell-index mono">{{ cell.index }}</span>
          <span class="cell-pointers">
            <span v-for="pointer in pointersAt(cell.index)" :key="pointer.name" class="cell-pointer label" :data-pointer="pointer.name">
              {{ pointer.name }}
            </span>
          </span>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.array-name {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}

.array-empty {
  margin: 0;
  padding: var(--space-4);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.cells {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
  min-inline-size: var(--size-control);
}

.cell-box {
  display: grid;
  place-items: center;
  min-inline-size: var(--size-control);
  min-block-size: var(--size-control);
  padding: var(--space-1) var(--space-2);
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-family: var(--font-mono);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

/* The same colours mean the same things in every visualizer. */
.is-active .cell-box {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-compared .cell-box {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.is-changed .cell-box {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-done .cell-box {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.cell-index {
  color: var(--text-soft);
}

/* Room for a pointer under every cell, so the row does not jump as it moves. */
.cell-pointers {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  min-block-size: var(--space-5);
}

.cell-pointer {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  white-space: nowrap;
}
</style>
