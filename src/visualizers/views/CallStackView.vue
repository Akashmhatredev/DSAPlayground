<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'

// The calls that have started and not finished, drawn as a pile of cards with
// the newest on top: the one running now. Each card says what it is waiting
// for, or what it is handing back. The words avoid the name of this pile until
// the lesson that teaches it; the lessons say what it is called.
const props = defineProps({
  /** A step's calls, first made first: [{ id, label, args, state, note }]. See trace.js. */
  calls: { type: Array, required: true },
})

const root = ref(null)
const newestFirst = computed(() => [...props.calls].reverse())
const words = { active: 'running now', waiting: '', returning: '' }

const description = computed(() => {
  const count = props.calls.length
  if (count === 0) return 'No calls are in progress.'
  const parts = newestFirst.value.map((frame) => `${frame.label}, ${frame.note || words[frame.state] || frame.state}`)
  return `${count} ${count === 1 ? 'call is' : 'calls are'} in progress, the newest first: ${parts.join('; ')}.`
})

// A new call slides in on top; nothing else moves.
watch(
  () => props.calls.length,
  async (length, before) => {
    if (!canAnimate() || length <= (before ?? length)) return
    const gsap = await loadGsap()
    await nextTick()
    const card = root.value?.querySelector('.frame')
    if (card) gsap.fromTo(card, { yPercent: -60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="calls">
    <p class="calls-name label">Calls in progress, newest on top</p>

    <div class="calls-scroll" tabindex="0" role="region" aria-label="Calls in progress">
      <div class="calls-picture" role="img" :aria-label="description">
        <p v-if="calls.length === 0" class="calls-empty mono">none: every call has finished</p>
        <ol v-else class="frames">
          <li v-for="frame in newestFirst" :key="frame.id" class="frame" :class="`is-${frame.state}`">
            <span class="frame-label mono">{{ frame.label }}</span>
            {{ ' ' }}
            <span class="frame-note">{{ frame.note || words[frame.state] }}</span>
          </li>
        </ol>
        <p class="calls-ground label">the program</p>
      </div>
    </div>

    <p class="calls-count mono">{{ calls.length }} {{ calls.length === 1 ? 'call' : 'calls' }} open</p>
  </div>
</template>

<style scoped>
.calls {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.calls-name,
.calls-count {
  margin: 0;
  color: var(--text-soft);
}

.calls-count {
  font-size: var(--font-size-sm);
}

/* A deep pile scrolls inside its own box. */
.calls-scroll {
  position: relative;
  max-block-size: 26rem;
  overflow: auto;
}

.calls-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.calls-picture {
  display: grid;
  gap: var(--space-2);
}

.calls-empty {
  margin: 0;
  padding: var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.frames {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.frame {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-3);
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
}

.frame-label {
  font-weight: var(--weight-bold);
}

.frame-note {
  font-size: var(--font-size-sm);
}

/* The call running now: on top, in the colour every visualizer uses for "active". */
.frame.is-active {
  box-shadow: var(--shadow-sm);
  background: var(--viz-active);
  color: var(--viz-on-active);
}

/* Waiting calls are drawn dashed: started, but paused until the call above them finishes. */
.frame.is-waiting {
  border-style: dashed;
}

.frame.is-returning {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.calls-ground {
  margin: 0;
  padding: var(--space-1) var(--space-3);
  border-block-start: var(--border-heavy);
  color: var(--text-soft);
}
</style>
