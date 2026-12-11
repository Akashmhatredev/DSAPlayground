<script setup>
import { RouterLink } from 'vue-router'
import { lessonLocation } from '@/router/locations'

defineProps({
  /** The lesson to link to: { id, title }. */
  lesson: { type: Object, required: true },
})
</script>

<template>
  <RouterLink class="lesson-ref" :to="lessonLocation(lesson.id)">{{ lesson.title }}</RouterLink>
</template>
