<script setup>
// One labelled example on the styleguide page: a name, a line about when to
// use the thing, and the live thing itself.
defineProps({
  title: { type: String, required: true },
  note: { type: String, default: '' },
})
</script>

<template>
  <article class="specimen">
    <h3 class="specimen-title">{{ title }}</h3>
    <p v-if="note" class="specimen-note text-soft prose">{{ note }}</p>
    <div class="specimen-stage">
      <slot />
    </div>
  </article>
</template>

<style scoped>
.specimen-title {
  margin-block-end: var(--space-2);
}

.specimen-note {
  margin-block-end: var(--space-4);
}

.specimen-stage {
  padding: var(--space-5);
  border: var(--border-dashed);
}
</style>
