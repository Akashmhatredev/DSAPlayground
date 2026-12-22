<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseDialog from '@/components/ui/BaseDialog.vue'
import { useInterviewStore } from '@/stores/interview'
import { useMockStore } from '@/stores/mock'
import { useProgressStore } from '@/stores/progress'
import { useRevisionStore } from '@/stores/revision'
import { count, listInWords } from '@/utils/words'

// Progress, interview ratings, mock interviews and revision are erased
// together: they are all records of what the learner did. The code they wrote
// in the playground is their work, not a record, and is kept.
const progress = useProgressStore()
const interview = useInterviewStore()
const mocks = useMockStore()
const revision = useRevisionStore()

const confirming = ref(false)
const erased = ref(false)
const erasedNote = ref(null)

// What is stored on this device, in words, leaving out anything there is none of.
const storedItems = computed(() => {
  const stored = progress.stored
  return [
    [stored.lessonsOpened, `${count(stored.lessonsOpened, 'lesson')} opened`],
    [stored.lessonsFinished, `${count(stored.lessonsFinished, 'lesson')} finished`],
    [stored.exercisesTried, `${count(stored.exercisesTried, 'exercise')} tried`],
    [stored.exercisesSolved, `${count(stored.exercisesSolved, 'exercise')} solved`],
    [stored.quizzesTaken, count(stored.quizzesTaken, 'quiz result')],
    [stored.bookmarks, count(stored.bookmarks, 'bookmark')],
    [stored.activeDays, count(stored.activeDays, 'active day')],
    [Object.keys(interview.ratings).length, count(Object.keys(interview.ratings).length, 'interview rating')],
    [mocks.history.length + (mocks.active ? 1 : 0), count(mocks.history.length + (mocks.active ? 1 : 0), 'mock interview')],
    [Object.keys(revision.snapshot().items).length, count(Object.keys(revision.snapshot().items).length, 'revised lesson')],
  ]
    .filter(([number]) => number > 0)
    .map(([, words]) => words)
})

// Saved progress that could not be read is still sitting on the device, so it
// can be erased too, even though nothing from it is shown.
const othersEmpty = computed(
  () => Object.keys(interview.ratings).length === 0 && Object.keys(interview.snapshot().notes).length === 0 && !mocks.active && mocks.history.length === 0 && Object.keys(revision.snapshot().items).length === 0,
)
const canErase = computed(() => !progress.isEmpty || progress.loadFailed || !othersEmpty.value)

async function erase() {
  progress.reset()
  interview.reset()
  mocks.reset()
  revision.reset()
  confirming.value = false
  erased.value = true

  // The button that opened the dialog is gone now, so focus has nowhere to
  // return to. It goes to the message that says what just happened.
  await nextTick()
  erasedNote.value?.focus()
}

// Once something new is recorded, "your progress was erased" is no longer news.
watch(
  () => progress.isEmpty && othersEmpty.value,
  (empty) => {
    if (!empty) erased.value = false
  },
)
</script>

<template>
  <section id="start-over" class="reset" aria-labelledby="reset-title">
    <h2 id="reset-title" class="reset-title">Start over</h2>

    <p v-if="erased" ref="erasedNote" class="reset-done" role="status" tabindex="-1">
      Your progress was erased. Nothing is stored on this device now.
    </p>

    <template v-else-if="canErase">
      <p v-if="storedItems.length > 0" class="prose">Stored on this device: {{ listInWords(storedItems) }}.</p>
      <p v-if="progress.loadFailed" class="prose reset-unreadable">
        The progress saved on this device could not be read. Erasing clears it away.
      </p>
      <p class="prose">
        You can erase all of it and begin again from zero. Erasing cannot be undone, so you will be
        asked to confirm.
      </p>
      <BaseButton @click="confirming = true">Erase my progress</BaseButton>
    </template>

    <p v-else class="prose">Nothing is stored on this device yet, so there is nothing to erase.</p>

    <BaseDialog v-model:open="confirming" title="Erase all progress?">
      <p>This removes everything recorded on this device:</p>
      <ul>
        <li v-for="item in storedItems" :key="item">{{ item }}</li>
        <li v-if="progress.loadFailed">the saved progress that could not be read</li>
      </ul>
      <p><strong>It cannot be undone.</strong></p>
      <template #actions>
        <BaseButton @click="confirming = false">Keep my progress</BaseButton>
        <BaseButton variant="primary" @click="erase">Erase everything</BaseButton>
      </template>
    </BaseDialog>
  </section>
</template>

<style scoped>
.reset {
  padding-block-start: var(--space-5);
  border-block-start: var(--border-heavy);
}

.reset-title {
  font-size: var(--font-size-xl);
}

.reset-done {
  display: inline-block;
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  background: var(--state-success);
}
</style>
