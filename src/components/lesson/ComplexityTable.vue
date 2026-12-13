<script setup>
import { computed } from 'vue'
import ComplexityBadge from './ComplexityBadge.vue'
import RichText from './RichText.vue'

// The work a method does in its best, its typical and its worst case, as a
// table. Lessons that come after growth rates have been taught also name the
// growth rate of each case.
const props = defineProps({
  /** The `complexity.time` part of a lesson: { best, average, worst, growth? }. */
  time: { type: Object, required: true },
})

const cases = computed(() =>
  [
    { id: 'best', name: 'Best case' },
    { id: 'average', name: 'Typical case' },
    { id: 'worst', name: 'Worst case' },
  ].map((entry) => ({ ...entry, text: props.time[entry.id], growth: props.time.growth?.[entry.id] ?? null })),
)
</script>

<template>
  <div class="scroll-x" tabindex="0" role="region" aria-label="Best, typical and worst case">
    <table class="cases" :class="{ 'has-growth': time.growth }">
      <caption class="sr-only">
        The work in the best, the typical and the worst case
      </caption>
      <tbody>
        <tr v-for="entry in cases" :key="entry.id">
          <th scope="row">
            <span class="case-name">{{ entry.name }}</span>
            <ComplexityBadge v-if="entry.growth" class="case-growth" :growth="entry.growth" />
          </th>
          <td><RichText :text="entry.text" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.cases {
  min-inline-size: 26rem;
  margin-block-end: var(--space-5);
}

.cases th {
  inline-size: 9rem;
}

/* Room for the badge under the name of the case. */
.cases.has-growth th {
  inline-size: 15rem;
}

.case-name {
  display: block;
}

.case-growth {
  margin-block-start: var(--space-2);
}
</style>
