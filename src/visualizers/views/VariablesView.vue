<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

const props = defineProps({
  /** A step's scopes: [{ title, variables: [{ name, value, state }] }]. */
  scopes: { type: Array, required: true },
})

const root = ref(null)

const words = { new: 'new', changed: 'just changed', active: 'being read' }

// One sentence per scope, for screen readers.
const description = computed(() => {
  const parts = props.scopes.map((scope) => {
    const title = scope.title || 'Names and what they hold'
    if (scope.variables.length === 0) return `${title}: nothing yet.`
    const items = scope.variables.map((variable) => {
      const note = words[variable.state]
      return `${variable.name} holds ${formatValue(variable.value)}${note ? ` (${note})` : ''}`
    })
    return `${title}: ${items.join('; ')}.`
  })
  return parts.join(' ') || 'Nothing is being remembered yet.'
})

// A new or changed value drops into its box, like a card being put in.
watch(
  () => props.scopes,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.box.is-new .box-value, .box.is-changed .box-value') ?? []) {
      gsap.fromTo(element, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
  },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="variables" role="img" :aria-label="description">
    <div v-for="scope in scopes" :key="scope.title" class="scope">
      <p v-if="scope.title" class="scope-title label">{{ scope.title }}</p>

      <p v-if="scope.variables.length === 0" class="scope-empty mono">nothing yet</p>

      <ul v-else class="boxes">
        <li v-for="variable in scope.variables" :key="variable.name" class="box" :class="`is-${variable.state}`">
          <span class="box-value">{{ formatValue(variable.value) }}</span>
          <span class="box-name">{{ variable.name }}</span>
        </li>
      </ul>
    </div>

    <p v-if="scopes.length === 0" class="scope-empty mono">nothing yet</p>
  </div>
</template>

<style scoped>
.variables {
  display: grid;
  gap: var(--space-4);
}

.scope-title {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}

.scope-empty {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.boxes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* A labelled box: the value is the card inside, the name is the label on the front. */
.box {
  display: flex;
  flex-direction: column;
  min-inline-size: 5.5rem;
  margin: 0;
  border: var(--border);
  background: var(--surface-sunk);
}

.box-value {
  display: grid;
  place-items: center;
  min-block-size: var(--size-control);
  margin: var(--space-2) var(--space-2) 0;
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-family: var(--font-mono);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  overflow-wrap: anywhere;
}

.box-name {
  margin: var(--space-2);
  padding: var(--space-1) var(--space-2);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
  text-align: center;
  overflow-wrap: anywhere;
}

.is-new .box-value,
.is-changed .box-value {
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-active .box-value {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-new,
.is-changed {
  box-shadow: var(--shadow-sm);
}
</style>
