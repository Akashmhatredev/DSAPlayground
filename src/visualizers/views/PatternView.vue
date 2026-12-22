<script setup>
import { computed } from 'vue'
import { listInWords } from '@/utils/words'

// A pattern looked for in a text: the text in boxes with their positions,
// the pattern under it, moved along to where it is being tried, and the pair
// of letters being compared marked as a match or a mismatch. Letters already
// matched are marked in both, places where the pattern was found are
// underlined, and a helper table (the fall-back table, the hashes, the Z
// values) sits under the pattern or under the text, lined up with them.
const props = defineProps({
  /** A step's match: { text, pattern, shift, compare, matched, state, found, table, window }. See trace.js. */
  match: { type: Object, required: true },
})

const columns = computed(() => Math.max(props.match.text.length, (props.match.shift ?? 0) + props.match.pattern.length, props.match.table?.under === 'text' ? props.match.table.values.length : 0, 1))
const textChars = computed(() => [...props.match.text])
const patternChars = computed(() => [...props.match.pattern])
const comparedAt = computed(() => (props.match.shift !== null && props.match.compare !== null ? props.match.shift + props.match.compare : null))
const inFound = (i) => props.match.found.some((start) => i >= start && i < start + props.match.foundLength)
const inMatched = (i) => props.match.shift !== null && i >= props.match.shift && i < props.match.shift + props.match.matched
const inWindow = (i) => props.match.window !== null && i >= props.match.window[0] && i <= props.match.window[1]

function textState(i) {
  if (i === comparedAt.value && ['match', 'mismatch'].includes(props.match.state)) return props.match.state
  if (props.match.state === 'found' && props.match.shift !== null && i >= props.match.shift && i < props.match.shift + props.match.pattern.length) return 'found'
  if (inMatched(i)) return 'matched'
  if (inWindow(i)) return 'window'
  return 'idle'
}

function patternState(j) {
  if (j === props.match.compare && ['match', 'mismatch'].includes(props.match.state)) return props.match.state
  if (props.match.state === 'found') return 'found'
  if (j < props.match.matched) return 'matched'
  return 'idle'
}

// The column of the grid each row's items start in: the first column holds the row's name.
const patternColumn = (j) => (props.match.shift ?? 0) + j + 2
const tableColumn = (k) => (props.match.table?.under === 'text' ? k : (props.match.shift ?? 0) + k) + 2
const cellText = (value) => (value === null || value === undefined ? '' : String(value))

const description = computed(() => {
  const { text, pattern, shift, compare, matched, state, found, table, window } = props.match
  const { textName, patternName } = props.match
  const named = (name, fallback) => (name === fallback ? fallback[0].toUpperCase() + fallback.slice(1) : `The row ${name}`)
  const parts = [`${named(textName, 'text')} "${text}", ${text.length} letters. ${named(patternName, 'pattern')} "${pattern}".`]
  if (shift !== null) parts.push(`The pattern is placed at position ${shift}.`)
  if (compare !== null && shift !== null && ['match', 'mismatch'].includes(state)) parts.push(`Comparing pattern letter ${compare}, "${pattern[compare]}", with text letter ${shift + compare}, "${text[shift + compare] ?? ''}": ${state === 'match' ? 'they match' : 'they differ'}.`)
  if (matched > 0 && state !== 'found') parts.push(`${matched} ${matched === 1 ? 'letter matches' : 'letters match'} so far.`)
  if (state === 'found') parts.push(`The whole pattern matches at position ${shift}.`)
  if (window) parts.push(`The window covers positions ${window[0]} to ${window[1]}.`)
  parts.push(found.length ? `Found so far at ${listInWords(found.map(String))}.` : 'Not found yet.')
  if (table) parts.push(`${table.name}: ${table.values.map(cellText).join(', ')}${table.active !== null ? `; now at ${table.active}` : ''}.`)
  return parts.join(' ')
})
</script>

<template>
  <div class="pattern">
    <div class="pattern-scroll" tabindex="0" role="region" aria-label="The text and the pattern">
      <div class="pattern-picture" role="img" :aria-label="description">
        <div class="pattern-grid mono" aria-hidden="true" :style="{ '--columns': columns }">
          <span class="row-name"></span>
          <span v-for="i in textChars.length" :key="`i${i}`" class="position" :style="{ gridColumn: i + 1 }">{{ i - 1 }}</span>

          <span class="row-name label">{{ match.textName }}</span>
          <span v-for="(char, i) in textChars" :key="`t${i}`" class="char" :class="[`is-${textState(i)}`, { 'is-occurrence': inFound(i) }]" :style="{ gridColumn: i + 2 }">{{ char }}</span>

          <template v-if="match.shift !== null">
            <span class="row-name label">{{ match.patternName }}</span>
            <span v-for="(char, j) in patternChars" :key="`p${j}`" class="char is-pattern" :class="`is-${patternState(j)}`" :style="{ gridColumn: patternColumn(j) }">{{ char }}</span>
          </template>

          <template v-if="match.table">
            <span class="row-name label">{{ match.table.name }}</span>
            <span v-for="(value, k) in match.table.values" :key="`v${k}`" class="value" :class="{ 'is-active': match.table.active === k }" :style="{ gridColumn: tableColumn(k) }">{{ cellText(value) }}</span>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pattern {
  min-inline-size: 0;
}

.pattern-scroll {
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.pattern-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.pattern-grid {
  display: grid;
  grid-template-columns: auto repeat(var(--columns), 2rem);
  gap: var(--space-1);
  align-items: center;
  inline-size: max-content;
}

/* Each row's name sits in the first column, and its items start a new row. */
.row-name {
  grid-column: 1;
  padding-inline-end: var(--space-2);
  color: var(--text-soft);
  white-space: nowrap;
}

.position {
  color: var(--text-soft);
  font-size: var(--font-size-xs);
  text-align: center;
}

.char,
.value {
  display: grid;
  place-items: center;
  min-block-size: 2rem;
  border: var(--border-light);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-weight: var(--weight-bold);
}

.char.is-pattern {
  border: var(--border);
}

.char.is-matched {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.char.is-match {
  background: var(--viz-done);
  color: var(--viz-on-done);
  outline: var(--border-base) solid var(--line);
}

.char.is-mismatch {
  background: var(--viz-active);
  color: var(--viz-on-active);
  outline: var(--border-base) solid var(--line);
  text-decoration: line-through;
}

.char.is-found {
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.char.is-window {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

/* A place where the pattern was found: underlined, whatever else is happening there. */
.char.is-occurrence {
  box-shadow: inset 0 calc(-1 * var(--border-base)) 0 var(--line);
}

.value {
  border-style: dashed;
  background: var(--surface-page);
  font-size: var(--font-size-sm);
}

.value.is-active {
  border-style: solid;
  background: var(--viz-active);
  color: var(--viz-on-active);
}
</style>
