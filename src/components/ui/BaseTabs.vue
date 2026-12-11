<script setup>
import { computed, nextTick, useId } from 'vue'

const props = defineProps({
  /** The tabs, in order: [{ id: 'learn', label: 'Learn' }, ...]. */
  tabs: {
    type: Array,
    required: true,
    validator: (tabs) => tabs.every((tab) => tab.id && tab.label),
  },
  /** What this group of tabs is for, read out by screen readers. */
  label: { type: String, required: true },
})

/** The id of the open tab. Without it, the first tab is open. */
const model = defineModel({ type: String, default: undefined })

const uid = useId()
const buttons = new Map()

const current = computed(() =>
  props.tabs.some((tab) => tab.id === model.value) ? model.value : props.tabs[0]?.id,
)

const tabId = (id) => `${uid}-tab-${id}`
const panelId = (id) => `${uid}-panel-${id}`

function remember(id, element) {
  if (element) buttons.set(id, element)
  else buttons.delete(id)
}

async function open(id, { focus = false } = {}) {
  model.value = id
  if (!focus) return
  await nextTick()
  buttons.get(id)?.focus()
}

// Arrow keys move between tabs and open the one they land on; Home and End
// jump to the first and last. Tab itself leaves the tab row for the panel.
function onKeydown(event) {
  const index = props.tabs.findIndex((tab) => tab.id === current.value)
  const last = props.tabs.length - 1
  const target = {
    ArrowRight: index === last ? 0 : index + 1,
    ArrowLeft: index === 0 ? last : index - 1,
    Home: 0,
    End: last,
  }[event.key]

  if (target === undefined) return
  event.preventDefault()
  open(props.tabs[target].id, { focus: true })
}
</script>

<template>
  <div class="tabs">
    <div class="tab-list" role="tablist" :aria-label="label" @keydown="onKeydown">
      <button
        v-for="tab in tabs"
        :id="tabId(tab.id)"
        :key="tab.id"
        :ref="(element) => remember(tab.id, element)"
        class="tab label"
        type="button"
        role="tab"
        :aria-selected="String(tab.id === current)"
        :aria-controls="panelId(tab.id)"
        :tabindex="tab.id === current ? 0 : -1"
        @click="open(tab.id)"
      >
        {{ tab.label }}
      </button>
    </div>

    <div
      v-for="tab in tabs"
      :id="panelId(tab.id)"
      :key="tab.id"
      class="tab-panel"
      role="tabpanel"
      :aria-labelledby="tabId(tab.id)"
      :hidden="tab.id !== current"
      tabindex="0"
    >
      <slot :name="tab.id" />
    </div>
  </div>
</template>

<style scoped>
.tab-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding-inline: var(--space-3);
}

.tab {
  position: relative;
  inset-block-start: var(--border-base);
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  background: var(--surface-sunk);
  color: var(--text);
  cursor: pointer;
}

.tab:hover {
  background: var(--highlight);
}

/* The open tab turns to ink and joins the panel below it. */
.tab[aria-selected='true'] {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.tab-panel {
  padding: var(--space-5);
  border: var(--border);
  box-shadow: var(--shadow-md);
  background: var(--surface-raised);
}

.tab-panel > :deep(:last-child) {
  margin-block-end: 0;
}
</style>
