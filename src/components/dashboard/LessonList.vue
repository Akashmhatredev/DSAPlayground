<script setup>
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import LessonRef from './LessonRef.vue'

defineProps({
  /**
   * The lessons to list, in the order to show them. Each is a lesson
   * ({ id, title, moduleTitle, completed }) with a `note` such as "opened today".
   */
  items: { type: Array, required: true },
  /** Words for a button on each item that removes it, such as "Remove the bookmark"; none when empty. */
  removeLabel: { type: String, default: '' },
})

/** `remove` is sent with a lesson's id when its remove button is pressed. */
defineEmits(['remove'])
</script>

<template>
  <ol class="lessons">
    <li v-for="item in items" :key="item.id" class="lesson">
      <div class="lesson-text">
        <LessonRef class="lesson-title" :lesson="item" />
        {{ ' ' }}
        <span class="lesson-meta mono">{{ item.moduleTitle }} · {{ item.note }}</span>
      </div>
      <span class="lesson-end">
        <BaseTag v-if="item.completed" tone="success">Finished</BaseTag>
        <BaseButton v-if="removeLabel" class="lesson-remove" size="sm" variant="ghost" :aria-label="`${removeLabel}: ${item.title}`" @click="$emit('remove', item.id)">
          <BaseIcon name="close" size="sm" />
          {{ removeLabel }}
        </BaseButton>
      </span>
    </li>
  </ol>
</template>

<style scoped>
.lesson-end {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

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
