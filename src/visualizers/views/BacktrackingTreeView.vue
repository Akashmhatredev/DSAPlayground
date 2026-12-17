<script setup>
import TreeDiagram from './TreeDiagram.vue'

// Every choice tried so far: what was chosen to reach each call, the dead ends
// that were given up, and the complete answers found.
defineProps({
  /** This step's tree. See trace.js. */
  tree: { type: Object, required: true },
  /** The tree at the end of the run, which fixes where each choice is drawn. */
  whole: { type: Object, required: true },
})
</script>

<template>
  <TreeDiagram :tree="tree" :whole="whole" kind="choices" name="Every choice tried so far" />
</template>
