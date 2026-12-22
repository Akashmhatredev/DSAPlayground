<script setup>
// The seven-step worksheet for one question: a box for each step of the
// method, kept on this device as it is typed.
import { computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import { MAX_NOTE, METHOD_STEPS } from '@/interview/performance'
import { useInterviewStore } from '@/stores/interview'

const props = defineProps({
  questionId: { type: String, required: true },
})

const interview = useInterviewStore()
const notes = computed(() => interview.notesOf(props.questionId))
const written = computed(() => METHOD_STEPS.filter((step) => notes.value[step.id]).length)
</script>

<template>
  <div class="worksheet">
    <ol class="worksheet-steps">
      <li v-for="(step, index) in METHOD_STEPS" :key="step.id" class="worksheet-step">
        <BaseField
          type="textarea"
          :rows="2"
          :label="`${index + 1}. ${step.title}`"
          :hint="step.prompt"
          :model-value="notes[step.id] ?? ''"
          @update:model-value="interview.saveNote(questionId, step.id, $event)"
        />
      </li>
    </ol>
    <p class="worksheet-note">
      <span role="status">{{ written === 0 ? 'Nothing written yet.' : `${written} of ${METHOD_STEPS.length} steps written.` }}</span>
      What you write is kept on this device, up to {{ MAX_NOTE.toLocaleString('en-GB') }} characters a box.
      {{ ' ' }}
      <BaseButton v-if="written > 0" size="sm" variant="ghost" @click="interview.clearNotes(questionId)">Empty the worksheet</BaseButton>
    </p>
  </div>
</template>

<style scoped>
.worksheet {
  display: grid;
  gap: var(--space-4);
}

.worksheet-steps {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.worksheet-note {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}
</style>
