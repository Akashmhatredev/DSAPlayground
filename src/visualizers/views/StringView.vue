<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'

// Strings, drawn as rows of characters with their positions. A string cannot
// be changed: when the code makes a new one, it is marked as new, and one that
// has been replaced is marked as no longer used. Nothing is edited in place.
const props = defineProps({
  /** A step's strings: [{ name, chars: [{ index, char, state }], status, pointers }]. See trace.js. */
  strings: { type: Array, required: true },
})

const root = ref(null)
const words = { active: 'being looked at', compared: 'being compared', changed: 'just changed', done: 'done' }
const statusWords = { new: 'a new string, just made', kept: '', old: 'no longer used' }
const statusTags = { new: 'new string', old: 'no longer used' }

/** A character as it is drawn: a space is shown as a dot, so that it can be seen. */
const shown = (char) => (char === ' ' ? '·' : char)
const spoken = (char) => (char === ' ' ? 'a space' : `'${char}'`)
const pointersAt = (string, index) => string.pointers.filter((pointer) => pointer.index === index)

function describe(string) {
  const label = `${string.name}${statusWords[string.status] ? `, ${statusWords[string.status]}` : ''}`
  if (string.chars.length === 0) return `The string ${label}: empty, no characters.`

  const text = string.chars.map((char) => char.char).join('')
  const notes = string.chars
    .map((char) => {
      const marks = [words[char.state], ...pointersAt(string, char.index).map((pointer) => `${pointer.name} points here`)].filter(Boolean)
      return marks.length ? `position ${char.index}, ${spoken(char.char)}, is ${marks.join(' and ')}` : null
    })
    .filter(Boolean)
  return `The string ${label}: '${text}', ${string.chars.length} ${string.chars.length === 1 ? 'character' : 'characters'}.${notes.length ? ` ${notes.join('; ')}.` : ''}`
}

const descriptions = computed(() => props.strings.map(describe))

watch(
  () => props.strings,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.string.is-new .string-chars, .char.is-changed .char-box, .char.is-active .char-box') ?? []) {
      gsap.fromTo(element, { y: -8, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="strings">
    <div v-for="(string, position) in strings" :key="string.name" class="string" :class="`is-${string.status}`">
      <!-- Said in words by the picture below, so not read twice. -->
      <p class="string-head" aria-hidden="true">
        <span class="string-name label">{{ string.name }}</span>
        <span v-if="statusTags[string.status]" class="string-tag label">{{ statusTags[string.status] }}</span>
      </p>

      <!-- A long string scrolls inside its own box, which can be scrolled with the keyboard. -->
      <div class="string-scroll" tabindex="0" role="region" :aria-label="`The string ${string.name}`">
        <div class="string-picture" role="img" :aria-label="descriptions[position]">
        <p v-if="string.chars.length === 0" class="string-empty mono">'' empty</p>
        <ol v-else class="string-chars">
          <li v-for="char in string.chars" :key="char.index" class="char" :class="`is-${char.state}`">
            <span class="char-box">{{ shown(char.char) }}</span>
            <span class="char-index mono">{{ char.index }}</span>
            <span class="char-pointers">
              <span v-for="pointer in pointersAt(string, char.index)" :key="pointer.name" class="char-pointer label">{{ pointer.name }}</span>
            </span>
          </li>
        </ol>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.strings {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

.string-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin: 0 0 var(--space-2);
}

.string-name {
  color: var(--text-soft);
}

.string-tag {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--highlight);
  color: var(--text);
}

.is-old .string-tag {
  background: var(--surface-sunk);
  color: var(--text-soft);
}

/* A string that is no longer used fades back: nothing points at it any more. */
.is-old .string-chars {
  opacity: 0.55;
}

.string-scroll {
  position: relative;
  max-inline-size: 100%;
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.string-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.string-empty {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.string-chars {
  display: flex;
  flex-wrap: nowrap;
  gap: var(--space-1);
  inline-size: max-content;
  margin: 0;
  padding: 0;
  list-style: none;
}

.char {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}

.char-box {
  display: grid;
  place-items: center;
  min-inline-size: var(--space-6);
  min-block-size: var(--space-6);
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-family: var(--font-mono);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.is-active .char-box {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-compared .char-box {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.is-changed .char-box {
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-done .char-box {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.char-index {
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}

.char-pointers {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-block-size: var(--space-5);
}

.char-pointer {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  white-space: nowrap;
}
</style>
