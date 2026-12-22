<script setup>
// The topics the learner's own results say need practice, weakest first, each
// with the evidence in words and where to practise it.
import { RouterLink } from 'vue-router'
import EmptyState from '@/components/ui/EmptyState.vue'
import { modules } from '@/content/curriculum'
import { MIN_EVIDENCE, WEAK_TOPIC_THRESHOLD } from '@/revision/weakness'
import { interviewLocation, lessonLocation } from '@/router/locations'
import { useRevisionStore } from '@/stores/revision'

defineProps({
  /** The level of the section heading. */
  level: { type: Number, default: 2 },
})

const revision = useRevisionStore()
const firstLesson = (topicId) => modules.find((module) => module.id === topicId)?.lessons[0]?.id
</script>

<template>
  <section class="weak" aria-labelledby="weak-title">
    <component :is="`h${level}`" id="weak-title" class="weak-title">Topics to practise</component>
    <p class="weak-how">
      Worked out from what you have done: your latest quiz scores, the exercises you tried, the interview questions you
      rated and your recent mock interviews. A topic is listed when those average below {{ WEAK_TOPIC_THRESHOLD }}% over at
      least {{ MIN_EVIDENCE }} results.
    </p>

    <ul v-if="revision.weakTopics.length > 0" class="weak-list">
      <li v-for="topic in revision.weakTopics" :key="topic.id" class="weak-topic">
        <p class="weak-name">
          <strong>{{ topic.title }}</strong>
          {{ ' ' }}
          <span class="mono weak-score">{{ topic.percent }}% across {{ topic.evidence }} results</span>
        </p>
        <ul class="weak-reasons">
          <li v-for="reason in topic.reasons" :key="reason">{{ reason }}</li>
        </ul>
        <p class="weak-links">
          <RouterLink :to="interviewLocation({ topic: topic.id })">Practise its interview questions</RouterLink>
          {{ ' ' }}·{{ ' ' }}
          <RouterLink v-if="firstLesson(topic.id)" :to="lessonLocation(firstLesson(topic.id))">Go back to its first lesson</RouterLink>
        </p>
      </li>
    </ul>
    <EmptyState v-else :label="revision.standing.length === 0 ? 'Nothing to go on yet' : 'None right now'">
      <p v-if="revision.standing.length === 0">
        Take a quiz, try an exercise, rate an interview question or finish a mock interview, and the topics that need
        practice will be picked out here, with the reasons.
      </p>
      <p v-else>
        No topic averages below {{ WEAK_TOPIC_THRESHOLD }}% on at least {{ MIN_EVIDENCE }} results. You have results in
        {{ revision.standing.length }} {{ revision.standing.length === 1 ? 'topic' : 'topics' }}.
      </p>
    </EmptyState>
  </section>
</template>

<style scoped>
.weak {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.weak-title,
.weak-how {
  margin: 0;
}

.weak-how {
  color: var(--text-soft);
}

.weak-list {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.weak-topic {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
  border: var(--border);
  border-inline-start: var(--border-heavy);
  background: var(--surface-raised);
}

.weak-name,
.weak-links {
  margin: 0;
}

.weak-score {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.weak-reasons {
  margin: 0;
}
</style>
