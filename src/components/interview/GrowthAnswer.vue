<script setup>
// The learner's answer to a complexity question that names its answer: the
// growth rate of the time, of the memory, or both, chosen from the seven the
// course teaches. With `checkable`, it can be checked at once.
import { computed, ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { checkGrowth } from '@/interview/checks'
import { GROWTH_RATES, growthById } from '@/utils/growth'

const props = defineProps({
  question: { type: Object, required: true },
  checkable: { type: Boolean, default: false },
})

const chosen = defineModel({ type: Object, default: () => ({}) })
const result = ref(null)

const parts = computed(() => Object.keys(props.question.answer ?? {}))
const labels = { time: 'How the time grows', space: 'How the memory grows' }
const options = [{ value: '', label: 'Choose a growth rate' }, ...GROWTH_RATES.map((rate) => ({ value: rate.id, label: `${rate.name}, ${rate.notation}` }))]

function choose(part, value) {
  chosen.value = { ...chosen.value, [part]: value || undefined }
  result.value = null
}

const complete = computed(() => parts.value.every((part) => chosen.value?.[part]))
const nameOf = (id) => {
  const rate = growthById(id)
  return rate ? `${rate.name.toLowerCase()}, ${rate.notation}` : id
}
</script>

<template>
  <div class="growth-answer">
    <div class="growth-fields">
      <BaseField
        v-for="part in parts"
        :key="part"
        type="select"
        :label="labels[part]"
        :options="options"
        :model-value="chosen?.[part] ?? ''"
        @update:model-value="choose(part, $event)"
      />
    </div>

    <template v-if="checkable">
      <div class="cluster">
        <BaseButton variant="primary" size="sm" :aria-disabled="!complete ? 'true' : undefined" @click="complete && (result = checkGrowth(question, chosen))">
          <BaseIcon name="check" size="sm" />
          Check my answer
        </BaseButton>
      </div>
      <ul v-if="result" class="growth-result" role="status">
        <li v-for="part in result.parts" :key="part.part" :class="part.right ? 'is-right' : 'is-wrong'">
          {{ labels[part.part] }}: {{ part.right ? `right, ${nameOf(part.expected)}.` : `not ${nameOf(part.chosen)}; it is ${nameOf(part.expected)}.` }}
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.growth-answer {
  display: grid;
  gap: var(--space-4);
}

.growth-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: var(--space-4);
}

.growth-result {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.growth-result li {
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  font-weight: var(--weight-bold);
}

.growth-result .is-right {
  background: var(--state-success);
}

.growth-result .is-wrong {
  background: var(--state-warning);
}
</style>
