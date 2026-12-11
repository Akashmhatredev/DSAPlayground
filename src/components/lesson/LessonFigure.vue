<script setup>
import { computed } from 'vue'
import { lessonFigure } from '@/components/figures/lessonFigures'
import RichText from './RichText.vue'

const props = defineProps({
  /** The key of the figure, such as 'labelled-boxes'. */
  figure: { type: String, required: true },
  caption: { type: String, default: '' },
})

const drawing = computed(() => lessonFigure(props.figure))
</script>

<template>
  <figure v-if="drawing" class="lesson-figure">
    <div class="lesson-figure-frame">
      <component :is="drawing" />
    </div>
    <figcaption v-if="caption" class="lesson-figure-caption">
      <RichText :text="caption" />
    </figcaption>
  </figure>
</template>

<style scoped>
.lesson-figure {
  margin: 0;
}

.lesson-figure-frame {
  padding: var(--space-4);
  border: var(--border);
  box-shadow: var(--shadow-md);
  background: var(--surface-page);
}

.lesson-figure-caption {
  max-inline-size: var(--measure);
  margin-block-start: var(--space-4);
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}
</style>
