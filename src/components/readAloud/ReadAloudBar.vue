<script setup>
// The player shown while something is being read aloud: what is being read,
// the paragraph before and after, pause and resume, stop, speed, voice, and
// whether to carry on into the rest of the page. It sits at the bottom of
// the window, and leaving the page stops the reading.
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { useReadAloudStore } from '@/stores/readAloud'
import ReadAloudSettings from './ReadAloudSettings.vue'

const reader = useReadAloudStore()
const route = useRoute()

// Reading belongs to a page: a new page stops it.
watch(
  () => route.path,
  () => reader.stop(),
)

const open = computed(() => reader.status !== 'idle')
const paused = computed(() => reader.status === 'paused')
const where = computed(() => {
  const total = reader.queue.length
  return `${reader.partTitle ? `${reader.partTitle}: ` : ''}${total > 1 ? `paragraph ${reader.position + 1} of ${total}` : 'one paragraph'}`
})

// Speed and voice are open on a wide screen and folded on a narrow one, where the player must stay short.
const moreOpen = ref(typeof window.matchMedia === 'function' ? window.matchMedia('(min-width: 48rem)').matches : true)

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    reader.stop()
  }
}
</script>

<template>
  <section v-if="open" class="reading" aria-label="Reading aloud" @keydown="onKeydown">
    <div class="container reading-row">
      <p class="reading-now">
        <span class="label reading-state">{{ paused ? 'Paused' : 'Reading aloud' }}</span>
        {{ ' ' }}
        <span class="reading-where">{{ where }}</span>
      </p>

      <div class="cluster reading-controls" role="group" aria-label="Reading controls">
        <BaseButton size="sm" :aria-disabled="reader.position === 0 ? 'true' : undefined" @click="reader.position > 0 && reader.previous()">
          <BaseIcon name="step-back" size="sm" />
          <span class="reading-word">Previous</span>
        </BaseButton>
        <BaseButton v-if="paused" size="sm" variant="primary" @click="reader.resume()">
          <BaseIcon name="play" size="sm" />
          <span class="reading-word">Carry on</span>
        </BaseButton>
        <BaseButton v-else size="sm" variant="primary" @click="reader.pause()">
          <BaseIcon name="pause" size="sm" />
          <span class="reading-word">Pause</span>
        </BaseButton>
        <BaseButton size="sm" @click="reader.next()">
          <BaseIcon name="step-forward" size="sm" />
          <span class="reading-word">Next</span>
        </BaseButton>
        <BaseButton size="sm" @click="reader.stop()">
          <BaseIcon name="stop" size="sm" />
          <span class="reading-word">Stop</span>
        </BaseButton>
      </div>

      <details class="reading-more" :open="moreOpen" @toggle="moreOpen = $event.target.open">
        <summary class="label">Speed and voice: {{ reader.settings.rate }}×</summary>
        <ReadAloudSettings class="reading-settings" :tryable="false" />
      </details>
    </div>
  </section>
</template>

<style scoped>
.reading {
  position: sticky;
  inset-block-end: 0;
  z-index: var(--z-sticky);
  border-block-start: var(--border-heavy);
  background: var(--surface-raised);
  box-shadow: 0 calc(-1 * var(--offset-sm)) 0 var(--line);
}

.reading-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
  padding-block: var(--space-3);
}

.reading-now,

.reading-now {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
  flex: 1 1 16rem;
  min-inline-size: 0;
}

.reading-state {
  padding: var(--space-1) var(--space-2);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.reading-where {
  overflow-wrap: anywhere;
}

.reading-more summary {
  /* Kept a list item, so the browser still draws its open-and-closed arrow. */
  display: list-item;
  min-block-size: var(--size-control);
  padding-block: var(--space-2);
  cursor: pointer;
}

.reading-more[open] {
  flex-basis: 100%;
}

.reading-settings {
  padding-block: var(--space-2);
}






/* On a narrow screen the controls keep their icons and their names for
   screen readers, and the player stays short. */
@media (max-width: 40rem) {
  .reading-word {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

</style>
