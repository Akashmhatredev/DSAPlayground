<script setup>
// A speaker button that reads part of the page aloud. It is shown only when
// the learner has turned reading aloud on, in a browser that can speak.
//
//   scope="part"   reads the whole part it sits in (the nearest <section>)
//   scope="here"   reads what it sits in: the nearest element marked
//                  data-read-target, or else its own parent (a paragraph,
//                  a list item)
//
// Pressed again while its text is being read, it stops.
import { computed, useTemplateRef } from 'vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { useReadAloudStore } from '@/stores/readAloud'

const props = defineProps({
  scope: { type: String, default: 'here', validator: (scope) => ['part', 'here'].includes(scope) },
  /** What the button does, for screen readers and as its tooltip: "Read this paragraph aloud". */
  label: { type: String, required: true },
})

const reader = useReadAloudStore()
const button = useTemplateRef('button')

const target = () => {
  const element = button.value
  if (!element) return null
  return props.scope === 'part' ? element.closest('section') : (element.closest('[data-read-target]') ?? element.parentElement)
}

// Showing "stop" only for reading this button started: a part's button stays a
// speaker while one of its paragraphs is read from that paragraph's button.
const active = computed(() => reader.status !== 'idle' && reader.isFrom(target()))

function press() {
  if (active.value) return reader.stop()
  const element = target()
  if (!element) return
  if (props.scope === 'part') reader.readPart(element)
  else reader.readHere(element)
}
</script>

<template>
  <button
    v-if="reader.supported && reader.settings.enabled"
    ref="button"
    type="button"
    class="listen"
    :class="[`listen-${scope}`, { 'is-active': active }]"
    :aria-label="active ? 'Stop reading aloud' : label"
    :aria-pressed="active ? 'true' : 'false'"
    :title="active ? 'Stop reading aloud' : label"
    data-read-skip
    @click="press"
  >
    <BaseIcon :name="active ? 'stop' : 'speaker'" size="sm" />
  </button>
</template>

<style scoped>
.listen {
  display: inline-grid;
  place-items: center;
  inline-size: var(--size-control);
  block-size: var(--size-control);
  margin-inline-end: var(--space-2);
  padding: 0;
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
  color: var(--text);
  vertical-align: middle;
  cursor: pointer;
}

/* Beside a paragraph it floats, so the text flows round it instead of each
   first line being stretched to its height. */
.listen-here {
  float: inline-start;
  margin-block: 0 var(--space-1);
}

.listen:hover {
  background: var(--highlight);
}

.listen.is-active {
  translate: var(--offset-sm) var(--offset-sm);
  box-shadow: none;
  background: var(--surface-inverse);
  color: var(--text-inverse);
}
</style>
