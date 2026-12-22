<script setup>
// A question's hints, one at a time, from gentle to direct.
import { nextTick, ref, useTemplateRef } from 'vue'
import RichText from '@/components/lesson/RichText.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'

defineProps({
  hints: { type: Array, required: true },
})

const shown = ref(0)
const list = useTemplateRef('list')

async function showNext() {
  shown.value += 1
  await nextTick()
  list.value?.lastElementChild?.focus()
}
</script>

<template>
  <div class="hints">
    <ol v-if="shown > 0" ref="list" class="hints-list">
      <li v-for="(hint, index) in hints.slice(0, shown)" :key="index" tabindex="-1"><RichText :text="hint" /></li>
    </ol>
    <BaseButton v-if="shown < hints.length" size="sm" @click="showNext">
      <BaseIcon name="idea" size="sm" />
      Show hint {{ shown + 1 }} of {{ hints.length }}
    </BaseButton>
    <p v-else class="hints-done mono">That is every hint.</p>
  </div>
</template>

<style scoped>
.hints {
  display: grid;
  gap: var(--space-3);
  justify-items: start;
}

.hints-list {
  margin: 0;
}

.hints-list li + li {
  margin-block-start: var(--space-2);
}

.hints-done {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}
</style>
