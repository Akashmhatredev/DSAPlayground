<script setup>
import { computed, shallowRef } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { lessonLocation } from '@/router/locations'
import { count } from '@/utils/words'
import { operationTrace } from '@/visualizers/arrayOps'
import { useStepPlayer } from '@/visualizers/player'
import ArrayView from '@/visualizers/views/ArrayView.vue'

// The landing page's live example: the same array, given one new value two
// ways, run for real by the engine the lessons use. Adding at the front moves
// every element; adding at the end moves none. It never starts by itself.
const start = [7, 3, 9, 4, 1]
const value = 5
const ways = [
  { id: 'front', label: 'Insert at the front', run: () => operationTrace('insert', start, { index: 0, value }) },
  { id: 'end', label: 'Add to the end', run: () => operationTrace('push', start, { value }) },
]

const chosen = shallowRef(ways[0])
const trace = shallowRef(ways[0].run())
const player = useStepPlayer(() => trace.value.steps)
const { index, playing, total, atEnd, step } = player

function choose(way) {
  chosen.value = way
  trace.value = way.run()
  player.reset()
}

function toggle() {
  if (atEnd.value) player.reset()
  player.toggle()
}

const moved = computed(() => trace.value.outcome.counts.moved)
const summary = computed(() =>
  moved.value === 0 ? 'Nothing had to move: 1 step.' : `${count(moved.value, 'element')} moved one place to make room, then 1 write: ${moved.value + 1} steps.`,
)
</script>

<template>
  <section class="live" aria-labelledby="live-title">
    <h2 id="live-title" class="live-title">Try it: one new value, two ways</h2>

    <div class="live-ways cluster" role="group" aria-label="Where the new value goes">
      <BaseButton v-for="way in ways" :key="way.id" size="sm" :pressed="chosen.id === way.id" @click="choose(way)">
        {{ way.label }}
      </BaseButton>
    </div>

    <ArrayView v-if="step" class="live-array" :array="step.array" />

    <p class="live-note" aria-live="polite">
      <span class="live-count label">Step {{ index + 1 }} of {{ total }}</span>
      {{ ' ' }}
      <span>{{ step?.note }}</span>
    </p>

    <p v-if="atEnd" class="live-summary">{{ summary }}</p>

    <div class="live-controls cluster">
      <BaseButton size="sm" variant="primary" @click="toggle">
        <BaseIcon :name="playing ? 'pause' : 'play'" size="sm" />
        {{ playing ? 'Pause' : atEnd ? 'Play again' : 'Play' }}
      </BaseButton>
      <BaseButton size="sm" :aria-disabled="atEnd ? 'true' : undefined" @click="player.next">
        <BaseIcon name="step-forward" size="sm" />
        Step
      </BaseButton>
      <BaseButton size="sm" variant="ghost" :to="lessonLocation('array-insert-and-delete', 'experiment')">
        Try it in the array lab
        <BaseIcon name="arrow-right" size="sm" />
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.live {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

.live-title {
  margin: 0;
  font-size: var(--font-size-md);
}

.live-note {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
  min-block-size: 4.5rem;
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  background: var(--highlight);
  font-size: var(--font-size-sm);
}

.live-count {
  flex: none;
}

.live-summary {
  margin: 0;
  font-weight: var(--weight-bold);
}
</style>
