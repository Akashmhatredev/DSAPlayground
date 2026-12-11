<script setup>
import BrandMark from './BrandMark.vue'

// The full product name: the DSA mark followed by the word "Playground".
// Screen readers get the plain name, "DSA Playground", once.
defineProps({
  size: {
    type: String,
    default: 'md',
    validator: (size) => ['sm', 'md', 'lg'].includes(size),
  },
  indexes: { type: Boolean, default: false },
  /** Use "dark" on ink surfaces. */
  tone: {
    type: String,
    default: 'light',
    validator: (tone) => ['light', 'dark'].includes(tone),
  },
})
</script>

<template>
  <span class="wordmark" :class="[`wordmark-${size}`, `wordmark-${tone}`]">
    <BrandMark :size="size" :indexes="indexes" :tone="tone" />
    <span class="sr-only">DSA </span>
    <span class="wordmark-word">Playground</span>
  </span>
</template>

<style scoped>
.wordmark {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  max-inline-size: 100%;
  color: var(--text);
}

.wordmark-dark {
  color: var(--text-inverse);
}

.wordmark-word {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-stretch: var(--stretch-display);
  font-weight: var(--weight-black);
  line-height: var(--leading-display);
  letter-spacing: var(--tracking-display);
}

.wordmark-sm .wordmark-word {
  font-size: var(--font-size-md);
}

.wordmark-lg {
  gap: var(--space-4);
}

.wordmark-lg .wordmark-word {
  font-size: var(--font-size-3xl);
}
</style>
