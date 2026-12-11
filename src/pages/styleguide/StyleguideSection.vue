<script setup>
defineProps({
  /** The anchor for in-page links, such as "colour". */
  id: { type: String, required: true },
  /** The section number as printed, such as "02". */
  index: { type: String, required: true },
  title: { type: String, required: true },
})
</script>

<template>
  <section :id="id" class="sg-section" :aria-labelledby="`${id}-title`">
    <header class="sg-head">
      <span class="sg-index label">{{ index }}</span>
      <h2 :id="`${id}-title`" class="sg-title">{{ title }}</h2>
    </header>
    <div v-if="$slots.intro" class="sg-intro prose">
      <slot name="intro" />
    </div>
    <div class="stack stack-loose">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.sg-section {
  padding-block-start: var(--space-6);
  border-block-start: var(--border-heavy);
}

.sg-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-3) var(--space-4);
  margin-block-end: var(--space-4);
}

.sg-index {
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  rotate: var(--tilt-strong);
}

.sg-title {
  margin: 0;
}

.sg-intro {
  margin-block-end: var(--space-6);
}
</style>
