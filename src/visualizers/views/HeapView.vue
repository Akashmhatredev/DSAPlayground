<script setup>
import { computed } from 'vue'
import ArrayView from './ArrayView.vue'
import TreeView from './TreeView.vue'

// A heap, drawn twice from the same array so the two pictures cannot
// disagree: as a tree, where the value at position i has its children at
// positions 2i + 1 and 2i + 2, and as the array itself. A cell marked in one
// is marked in the other. Cells past the heap's size (the sorted part, during
// heap sort) are only in the array.
const props = defineProps({
  /** A step's heap: { name, kind, size, cells: [{ index, value, state }], pointers }. See trace.js. */
  heap: { type: Object, required: true },
})

const id = (index) => `h${index}`

/** The column of each position of a complete tree of `size` places: its place in in-order. */
function columns(size) {
  const slots = {}
  let column = 0
  const walk = (index) => {
    if (index >= size) return
    walk(2 * index + 1)
    slots[id(index)] = column++
    walk(2 * index + 2)
  }
  walk(0)
  return slots
}

const tree = computed(() => {
  const { size, cells, pointers, kind } = props.heap
  const slots = columns(size)
  return {
    name: `${props.heap.name} as a tree (${kind === 'max' ? 'largest' : 'smallest'} on top)`,
    root: size > 0 ? id(0) : null,
    nodes: cells.slice(0, size).map((cell) => ({
      id: id(cell.index),
      value: cell.value,
      left: 2 * cell.index + 1 < size ? id(2 * cell.index + 1) : null,
      right: 2 * cell.index + 2 < size ? id(2 * cell.index + 2) : null,
      slot: slots[id(cell.index)],
      depth: Math.floor(Math.log2(cell.index + 1)),
      state: cell.state,
      note: `[${cell.index}]`,
    })),
    pointers: pointers.filter((pointer) => pointer.index < size).map((pointer) => ({ name: pointer.name, node: id(pointer.index) })),
    visit: [],
    rewired: [],
  }
})

const array = computed(() => ({
  name: `${props.heap.name} as an array${props.heap.size < props.heap.cells.length ? `: the heap is positions 0 to ${props.heap.size - 1}` : ''}`,
  cells: props.heap.cells,
  pointers: props.heap.pointers,
  capacity: props.heap.cells.length,
  moves: [],
  outside: null,
  window: props.heap.size < props.heap.cells.length && props.heap.size > 0 ? { from: 0, to: props.heap.size - 1, label: 'heap' } : null,
  totals: null,
}))
</script>

<template>
  <div class="heap">
    <TreeView :tree="tree" :arrows="false" />
    <ArrayView :array="array" />
  </div>
</template>

<style scoped>
.heap {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}
</style>
