<script setup>
// Choosing a mock interview: a ready-made one, or topics, level, number of
// questions and time of the learner's own choosing.
import { computed, reactive, ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { bank, bankTopics, topicTitle } from '@/interview/bank'
import { ANY_LEVEL, MAX_QUESTIONS, MIN_QUESTIONS, MOCK_DURATIONS, PRESETS, matchingQuestions, normalSetup } from '@/interview/mock'
import { count } from '@/utils/words'

const props = defineProps({
  /** True while a session is being started. */
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['start'])

const matching = (setup) => matchingQuestions(bank, normalSetup(setup)).length

const presets = PRESETS.map((preset) => ({ ...preset, matches: matching({ ...preset }) }))
const presetTopics = (preset) => (preset.topics.length === 0 ? 'Every topic' : preset.topics.map(topicTitle).join(', '))

const custom = reactive({ topics: [], level: ANY_LEVEL, count: 4, minutes: 30 })
const allTopics = computed({
  get: () => custom.topics.length === 0,
  set: (value) => {
    if (value) custom.topics = []
  },
})
function toggleTopic(id, on) {
  custom.topics = on ? [...custom.topics, id] : custom.topics.filter((topic) => topic !== id)
}

const levelOptions = [
  { value: ANY_LEVEL, label: 'Every level' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]
const countOptions = Array.from({ length: MAX_QUESTIONS - MIN_QUESTIONS + 1 }, (unused, index) => ({ value: MIN_QUESTIONS + index, label: count(MIN_QUESTIONS + index, 'question') }))
const minuteOptions = MOCK_DURATIONS.map((minutes) => ({ value: minutes, label: `${minutes} minutes` }))

const customMatches = computed(() => matching({ ...custom, topics: [...custom.topics] }))
const customNote = computed(() => {
  if (customMatches.value === 0) return 'No questions match these choices. Add topics or choose another level.'
  if (customMatches.value < custom.count) return `Only ${count(customMatches.value, 'question')} ${customMatches.value === 1 ? 'matches' : 'match'}, so the interview will have ${customMatches.value}.`
  return `${count(customMatches.value, 'question')} match; ${custom.count} will be chosen at random.`
})

const startCustom = () => customMatches.value > 0 && !props.busy && emit('start', { ...custom, topics: [...custom.topics], preset: null })
const startPreset = (preset) => !props.busy && emit('start', { topics: [...preset.topics], level: preset.level, count: preset.count, minutes: preset.minutes, preset: preset.id })
const open = ref(false)
</script>

<template>
  <div class="setup">
    <section aria-labelledby="presets-title">
      <h2 id="presets-title" class="setup-title">Ready-made interviews</h2>
      <ul class="presets">
        <li v-for="preset in presets" :key="preset.id">
          <BaseCard as="article" class="preset" :label="`${preset.minutes} min`">
            <h3 class="preset-title">{{ preset.title }}</h3>
            <p class="preset-blurb">{{ preset.blurb }}</p>
            <p class="preset-facts mono">{{ count(preset.count, 'question') }} · {{ preset.minutes }} minutes · {{ presetTopics(preset) }}</p>
            <BaseButton :aria-label="`Start: ${preset.title.toLowerCase()}`" :aria-disabled="busy ? 'true' : undefined" @click="startPreset(preset)">
              <BaseIcon name="clock" size="sm" />
              Start
            </BaseButton>
          </BaseCard>
        </li>
      </ul>
    </section>

    <section aria-labelledby="custom-title" class="custom">
      <h2 id="custom-title" class="setup-title">Your own</h2>
      <form class="custom-form" @submit.prevent="startCustom">
        <fieldset class="custom-topics">
          <legend class="label">Topics</legend>
          <label class="check">
            <input v-model="allTopics" type="checkbox" />
            Every topic
          </label>
          <details class="custom-more" :open="open" @toggle="open = $event.target.open">
            <summary class="label">Choose topics ({{ custom.topics.length === 0 ? 'none chosen: every topic' : `${custom.topics.length} chosen` }})</summary>
            <div class="custom-list">
              <label v-for="topic in bankTopics" :key="topic.id" class="check">
                <input type="checkbox" :checked="custom.topics.includes(topic.id)" @change="toggleTopic(topic.id, $event.target.checked)" />
                {{ topic.title }}
              </label>
            </div>
          </details>
        </fieldset>
        <div class="custom-fields">
          <BaseField v-model="custom.level" type="select" label="Level" :options="levelOptions" />
          <BaseField :model-value="custom.count" type="select" label="Questions" :options="countOptions" @update:model-value="custom.count = Number($event)" />
          <BaseField :model-value="custom.minutes" type="select" label="Time" :options="minuteOptions" @update:model-value="custom.minutes = Number($event)" />
        </div>
        <p class="custom-note" role="status">{{ customNote }}</p>
        <div>
          <BaseButton type="submit" variant="primary" :aria-disabled="customMatches === 0 || busy ? 'true' : undefined">
            <BaseIcon name="clock" size="sm" />
            Start the interview
          </BaseButton>
        </div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.setup {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-7);
}

.setup-title {
  margin-block: 0 var(--space-4);
  font-size: var(--font-size-xl);
}

.presets {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.preset {
  display: grid;
  gap: var(--space-3);
  align-content: start;
  block-size: 100%;
}

.preset-title {
  margin: 0;
  font-size: var(--font-size-lg);
}

.preset-blurb,
.preset-facts {
  margin: 0;
}

.preset-facts {
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}

.preset :deep(.button) {
  justify-self: start;
}

.custom-form {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-5);
  border: var(--border-heavy);
  box-shadow: var(--shadow-md);
  background: var(--surface-raised);
}

.custom-topics {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  border: 0;
  min-inline-size: 0;
}

.custom-topics legend {
  margin-block-end: var(--space-2);
  padding: 0;
}

.custom-more summary {
  cursor: pointer;
}

.custom-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
  gap: var(--space-2) var(--space-4);
  margin-block-start: var(--space-3);
}

.check {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  min-block-size: var(--size-control);
}

.check input {
  margin: 0;
  accent-color: var(--text);
}

.custom-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: var(--space-4);
}

.custom-note {
  margin: 0;
  font-weight: var(--weight-bold);
}
</style>
