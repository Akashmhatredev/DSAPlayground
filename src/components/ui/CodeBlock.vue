<script setup>
import { computed } from 'vue'
import { tokenizeLines } from '@/utils/highlight'

const props = defineProps({
  /** The source code to show. */
  code: { type: String, required: true },
  /** The language of the code. Languages without a tokenizer are shown uncoloured. */
  language: { type: String, default: 'javascript' },
  /**
   * Lines to mark, by line number as displayed. Each entry is one line (3) or
   * an inclusive range ([5, 8]).
   */
  highlight: { type: Array, default: () => [] },
  /** The number shown beside the first line. */
  startLine: { type: Number, default: 1 },
  lineNumbers: { type: Boolean, default: true },
  /** A short caption, such as a file name. Also names the block for screen readers. */
  label: { type: String, default: '' },
})

// One trailing line break is how files end, not an empty last line to show.
const lines = computed(() => tokenizeLines(props.code.replace(/\n$/, ''), props.language))

const marked = computed(() => {
  const numbers = new Set()
  for (const entry of props.highlight) {
    const [from, to] = Array.isArray(entry) ? entry : [entry, entry]
    for (let line = from; line <= to; line += 1) numbers.add(line)
  }
  return numbers
})

const regionName = computed(() => (props.label ? `Code: ${props.label}` : 'Code sample'))
</script>

<template>
  <figure class="code-block">
    <figcaption v-if="label" class="code-caption label">{{ label }}</figcaption>
    <!-- Long lines scroll sideways, so the scrolling area must be reachable by keyboard. -->
    <div class="code-scroll" tabindex="0" role="region" :aria-label="regionName">
      <!-- prettier-ignore -->
      <pre class="code-pre"><code class="code"><span v-for="(line, index) in lines" :key="index" class="code-line" :class="{ 'is-marked': marked.has(startLine + index) }"><span v-if="lineNumbers" class="code-number" aria-hidden="true">{{ startLine + index }}</span><span class="code-text"><span v-for="(token, position) in line" :key="position" :class="`token-${token.type}`">{{ token.text }}</span>{{ '\n' }}</span></span></code></pre>
    </div>
  </figure>
</template>

<style scoped>
.code-block {
  margin: 0;
  border: var(--border);
  box-shadow: var(--shadow-accent);
  background: var(--code-surface);
  color: var(--code-text);
}

.code-caption {
  padding: var(--space-2) var(--space-4);
  border-block-end: var(--border-thin) solid var(--code-line);
  color: var(--code-comment);
}

.code-scroll {
  --focus: var(--focus-on-dark);

  position: relative;
  overflow-x: auto;
}

/* Draw the focus ring inside the block, where it sits on ink. */
.code-scroll:focus-visible {
  outline-offset: calc(-1 * var(--focus-width));
}

/* As wide as its longest line, so marked lines are filled edge to edge. */
.code-pre {
  inline-size: max-content;
  min-inline-size: 100%;
  margin: 0;
  padding: var(--space-4) 0;
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
  tab-size: 2;
}

.code {
  display: block;
}

.code-line {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  padding-inline: var(--space-4);
}

.code-line.is-marked {
  box-shadow: inset var(--border-thick) 0 0 var(--code-marker);
  background: var(--code-line);
}

.code-number {
  min-inline-size: 2ch;
  margin-inline-end: var(--space-4);
  color: var(--code-comment);
  text-align: end;
  user-select: none;
}

.code-text {
  white-space: pre;
}

.token-keyword {
  color: var(--code-keyword);
}

.token-string,
.token-regex {
  color: var(--code-string);
}

.token-number {
  color: var(--code-number);
}

.token-literal {
  color: var(--code-literal);
}

.token-comment {
  color: var(--code-comment);
  font-style: italic;
}

.token-punctuation {
  color: var(--code-punctuation);
}

.token-function {
  font-weight: var(--weight-bold);
}
</style>
