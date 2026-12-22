<script setup>
// Keeps a failure inside one part of a page. If something below throws while
// it is drawn or updated (a visualizer meeting an input nobody foresaw, an
// editor that will not load), this box says so in words and offers to try
// again, and the rest of the page goes on working.
import { nextTick, onErrorCaptured, ref, useTemplateRef } from 'vue'
import BaseButton from './BaseButton.vue'
import BaseIcon from './BaseIcon.vue'

const props = defineProps({
  /** What failed, in a few words: "This visualizer", "The code editor". */
  what: { type: String, default: 'This part of the page' },
})

const failed = ref(null)
const attempt = ref(0)
const message = useTemplateRef('message')

onErrorCaptured((error) => {
  failed.value = error instanceof Error ? error.message : String(error)
  // The error is still reported to the console, where a developer can find it.
  console.error(`${props.what} failed:`, error)
  nextTick(() => message.value?.focus())
  return false
})

/** Draws the part again from the start. */
function retry() {
  failed.value = null
  attempt.value += 1
}
</script>

<template>
  <div v-if="failed" ref="message" class="boundary" role="alert" tabindex="-1">
    <p class="boundary-title"><BaseIcon name="warning" size="sm" /> {{ what }} stopped working.</p>
    <p class="boundary-text">
      Something went wrong while it was being drawn, so it was stopped here. The rest of the page still works. Trying again
      starts it afresh; if it fails again, reloading the page may help.
    </p>
    <p class="boundary-detail mono">{{ failed }}</p>
    <BaseButton size="sm" @click="retry">
      <BaseIcon name="reset" size="sm" />
      Try again
    </BaseButton>
  </div>
  <div v-else :key="attempt" class="boundary-body"><slot /></div>
</template>

<style scoped>
.boundary {
  display: grid;
  gap: var(--space-3);
  justify-items: start;
  padding: var(--space-5);
  border: var(--border-heavy);
  background: var(--state-warning);
}

.boundary-title {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  margin: 0;
  font-weight: 700;
}

.boundary-body {
  display: contents;
}

.boundary-text,
.boundary-detail {
  margin: 0;
}

.boundary-detail {
  font-size: var(--font-size-xs);
  overflow-wrap: anywhere;
}
</style>
