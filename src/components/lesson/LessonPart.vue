<script setup>
import ListenButton from '@/components/readAloud/ListenButton.vue'

defineProps({
  /** The section: { id, title, number }. See sections.js. */
  part: { type: Object, required: true },
  /** A sentence under the heading saying what the section is for. */
  lead: { type: String, default: '' },
})
</script>

<template>
  <section :id="part.id" class="part">
    <header class="part-head">
      <span class="part-number label" aria-hidden="true">{{ part.number }}</span>
      <h2 class="part-title">{{ part.title }}</h2>
      <ListenButton class="part-listen" scope="part" :label="`Read “${part.title}” aloud`" />
    </header>
    <p v-if="lead || $slots.lead" class="part-lead">
      <slot name="lead">{{ lead }}</slot>
    </p>
    <slot />
  </section>
</template>

<style scoped>
.part-head {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  margin-block-end: var(--space-5);
  padding-block-start: var(--space-4);
  border-block-start: var(--border-heavy);
}

.part-listen {
  align-self: center;
  margin-inline-start: auto;
}

.part-number {
  color: var(--text-accent);
}

.part-title {
  margin: 0;
  font-size: var(--font-size-xl);
}

.part-lead {
  max-inline-size: var(--measure);
  color: var(--text-soft);
}
</style>
