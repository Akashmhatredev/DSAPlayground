<script setup>
import BaseTag from '@/components/ui/BaseTag.vue'
import LessonRef from './LessonRef.vue'

defineProps({
  /**
   * The lessons to list, in the order to show them. Each is a lesson
   * ({ id, title, moduleTitle, completed }) with a `note` such as "opened today".
   */
  items: { type: Array, required: true },
})
</script>

<template>
  <ol class="lessons">
    <li v-for="item in items" :key="item.id" class="lesson">
      <div class="lesson-text">
        <LessonRef class="lesson-title" :lesson="item" />
        {{ ' ' }}
        <span class="lesson-meta mono">{{ item.moduleTitle }} · {{ item.note }}</span>
      </div>
      <BaseTag v-if="item.completed" tone="success">Finished</BaseTag>
    </li>
  </ol>
</template>

<style scoped>
.lessons {
  margin: 0;
  padding: 0;
  list-style: none;
}

.lesson {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
  margin: 0;
  padding-block: var(--space-3);
  border-block-end: var(--border-dashed);
}

.lesson:first-child {
  border-block-start: var(--border-dashed);
}

.lesson-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  min-inline-size: 0;
}

.lesson-title {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  line-height: var(--leading-heading);
}

.lesson-meta {
  color: var(--text-soft);
}
</style>
