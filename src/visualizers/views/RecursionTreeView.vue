<script setup>
import TreeDiagram from './TreeDiagram.vue'

// Every call a function that calls itself has made so far, each under the call
// that made it. A call with the same arguments as an earlier one is marked
// "again": the same work, done twice.
defineProps({
  /** This step's tree. See trace.js. */
  tree: { type: Object, required: true },
  /** The tree at the end of the run, which fixes where each call is drawn. */
  whole: { type: Object, required: true },
})
</script>

<template>
  <TreeDiagram :tree="tree" :whole="whole" kind="calls" name="Every call so far" />
</template>
