<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLessonLocation } from '@/composables/lessonLink'

const props = defineProps({
  /** The lesson to name: { id, title }. */
  lesson: { type: Object, required: true },
})

const lessonLocation = useLessonLocation()
const location = computed(() => lessonLocation(props.lesson.id))
</script>

<template>
  <!-- A link once lesson pages exist; until then the lesson's name as plain text. -->
  <RouterLink v-if="location" class="lesson-ref" :to="location">{{ lesson.title }}</RouterLink>
  <span v-else class="lesson-ref">{{ lesson.title }}</span>
</template>
