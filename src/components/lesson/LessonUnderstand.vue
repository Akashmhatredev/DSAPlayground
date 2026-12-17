<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import QuizPanel from '@/components/quiz/QuizPanel.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { modules } from '@/content/curriculum'
import { findLesson } from '@/content/lessons'
import { PASS_MARK } from '@/quiz/check'
import { lessonLocation } from '@/router/locations'
import ExerciseCard from './ExerciseCard.vue'
import InterviewQuestion from './InterviewQuestion.vue'
import LessonPart from './LessonPart.vue'
import RichText from './RichText.vue'
import { partsOf } from './sections'

// The Understand phase: the quiz, then interview questions, practice and
// where to go next.
const props = defineProps({
  /** A lesson in the format described in src/content/schema.js. */
  lesson: { type: Object, required: true },
})

const part = partsOf('understand')

// Where each "related" entry leads. A lesson leads to that lesson. A topic
// leads to its place on the curriculum map, whether or not it is built yet.
const related = computed(() =>
  props.lesson.related.map((entry) => {
    if (entry.lesson) {
      const target = findLesson(entry.lesson)
      return { key: entry.lesson, title: target?.title ?? entry.lesson, kind: 'Lesson', why: entry.why, to: lessonLocation(entry.lesson) }
    }
    const module = modules.find((candidate) => candidate.id === entry.module)
    return {
      key: entry.module,
      title: module?.title ?? entry.module,
      kind: 'Topic',
      why: entry.why,
      to: { name: 'learn', hash: `#topic-${entry.module}` },
      planned: !module || module.lessons.length === 0,
    }
  }),
)
</script>

<template>
  <div class="content">
    <LessonPart :part="part.quiz">
      <template #lead>
        {{ lesson.quiz.length }} questions on this lesson. Each answer is explained as soon as you check it. Getting
        {{ PASS_MARK }}% or more is a pass, and a pass marks the lesson as finished. You can take the quiz as often
        as you like.
      </template>
      <QuizPanel :lesson-id="lesson.id" :questions="lesson.quiz" />
    </LessonPart>

    <LessonPart :part="part.interview">
      <template #lead>
        Many programming jobs test these ideas in an interview, where you answer questions while someone listens. These
        are the kind of questions asked. Try each one before you open its answer.
      </template>
      <div class="questions">
        <InterviewQuestion
          v-for="(question, index) in lesson.interview"
          :key="question.id"
          :question="question"
          :number="index + 1"
        />
      </div>
    </LessonPart>

    <LessonPart :part="part.practice">
      <div class="exercises">
        <ExerciseCard
          v-for="(exercise, index) in lesson.exercises"
          :key="exercise.id"
          :exercise="exercise"
          :number="index + 1"
          :lesson-id="lesson.id"
        />
      </div>
    </LessonPart>

    <LessonPart :part="part.related">
      <ul class="related">
        <li v-for="entry in related" :key="entry.key" class="related-item">
          <p class="related-top">
            <span class="label">{{ entry.kind }}</span>
            {{ ' ' }}
            <RouterLink class="related-link" :to="entry.to">{{ entry.title }}</RouterLink>
            {{ ' ' }}
            <BaseTag v-if="entry.planned">Not built yet</BaseTag>
          </p>
          <p class="related-why"><RichText :text="entry.why" /></p>
        </li>
      </ul>
    </LessonPart>
  </div>
</template>

<style scoped>
.content {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  min-inline-size: 0;
}

.questions {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
}

.exercises {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-7);
}

.related {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.related-item {
  margin: 0;
  padding-block-end: var(--space-4);
  border-block-end: var(--border-dashed);
}

.related-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2) var(--space-3);
  margin: 0 0 var(--space-1);
}

.related-link {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.related-why {
  margin: 0;
}
</style>
