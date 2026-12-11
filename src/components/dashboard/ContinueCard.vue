<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { useLessonLocation } from '@/composables/lessonLink'
import LessonRef from './LessonRef.vue'

const props = defineProps({
  /**
   * What the progress store suggests doing next: { kind, lesson, after }.
   * Null while the curriculum has no lessons at all.
   */
  next: { type: Object, default: null },
})

const lessonLocation = useLessonLocation()

// The words for each kind of suggestion that names a lesson.
const wording = {
  start: {
    title: 'Start here.',
    text: () => 'You have not opened a lesson yet. This is the first one.',
    action: 'Open the first lesson',
  },
  resume: {
    title: 'Pick up where you stopped.',
    text: () => 'This is the lesson you opened most recently, and it is not finished.',
    action: 'Back to this lesson',
  },
  next: {
    title: 'Next up.',
    text: (next) => `You finished “${next.after.title}”. This one comes next.`,
    action: 'Open the next lesson',
  },
}

const words = computed(() => (props.next?.lesson ? wording[props.next.kind] : null))
const location = computed(() => (props.next?.lesson ? lessonLocation(props.next.lesson.id) : null))
</script>

<template>
  <BaseCard as="section" class="continue" tone="ink" shadow="accent" label="Continue" aria-labelledby="continue-title">
    <!-- A lesson to go to. -->
    <template v-if="words">
      <h2 id="continue-title" class="continue-title">{{ words.title }}</h2>
      <p class="prose">{{ words.text(next) }}</p>
      <p class="continue-lesson">
        <LessonRef class="continue-name" :lesson="next.lesson" />
        {{ ' ' }}
        <span class="label">{{ next.lesson.moduleTitle }}</span>
      </p>
      <BaseButton v-if="location" variant="primary" :to="location">
        {{ words.action }}
        <BaseIcon name="arrow-right" size="sm" />
      </BaseButton>
    </template>

    <!-- Lessons exist and every one of them is finished. -->
    <template v-else-if="next">
      <h2 id="continue-title" class="continue-title">Every lesson is finished.</h2>
      <p class="prose">
        You have finished every lesson that exists so far. More are being written. Until they
        arrive, the curriculum map shows what is coming.
      </p>
      <BaseButton variant="primary" :to="{ name: 'learn' }">
        Open the curriculum map
        <BaseIcon name="arrow-right" size="sm" />
      </BaseButton>
    </template>

    <!-- No lessons exist at all. -->
    <template v-else>
      <h2 id="continue-title" class="continue-title">Nothing to continue yet.</h2>
      <p class="prose">
        No lessons have been built so far. When the first ones arrive, this card will take you
        straight back to the lesson you were on.
      </p>
      <BaseButton variant="primary" :to="{ name: 'learn' }">
        See what is coming
        <BaseIcon name="arrow-right" size="sm" />
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.continue-lesson {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  margin-block: var(--space-5);
  padding-inline-start: var(--space-4);
  border-inline-start: var(--border-thick) solid var(--accent);
}

.continue-name {
  font-family: var(--font-display);
  font-size: var(--font-size-xl);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}
</style>
