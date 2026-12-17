<script setup>
// The code editor: CodeMirror 6, with JavaScript colouring, line numbers,
// undo, bracket matching and Tab to indent.
//
// Tab indents, so a keyboard user needs another way out: pressing Escape and
// then Tab moves the focus on to the next thing on the page (CodeMirror's own
// rule). The hint under the editor says so, and the editor is described by it.
import { history, defaultKeymap, historyKeymap, indentWithTab } from '@codemirror/commands'
import { bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { Compartment, EditorState, StateEffect, StateField } from '@codemirror/state'
import { Decoration, EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view'
import { classHighlighter } from '@lezer/highlight'
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { languageOf } from '@/playground/languages'

const props = defineProps({
  /** What the editor holds, for screen readers: "Your code for Countdown". */
  label: { type: String, required: true },
  /** The language the code is in. */
  language: { type: String, default: 'javascript' },
  /** A line to mark as the place an error happened, counted from 1, or null. */
  errorLine: { type: Number, default: null },
})

const code = defineModel({ type: String, default: '' })

const hintId = `${useId()}-editor-hint`
const host = ref(null)
const ready = ref(false)
let view = null
const languageSlot = new Compartment()
const labelSlot = new Compartment()

// The error line is a decoration that follows the text as it is edited.
const setErrorLine = StateEffect.define()
const errorLineField = StateField.define({
  create: () => Decoration.none,
  update(lines, transaction) {
    let next = lines.map(transaction.changes)
    for (const effect of transaction.effects) {
      if (!effect.is(setErrorLine)) continue
      const number = effect.value
      if (number === null || number < 1 || number > transaction.state.doc.lines) next = Decoration.none
      else next = Decoration.set([Decoration.line({ class: 'cm-error-line' }).range(transaction.state.doc.line(number).from)])
    }
    return next
  },
  provide: (field) => EditorView.decorations.from(field),
})

const contentAttributes = () =>
  EditorView.contentAttributes.of({ 'aria-label': props.label, 'aria-describedby': hintId, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' })

onMounted(async () => {
  view = new EditorView({
    parent: host.value,
    state: EditorState.create({
      doc: code.value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        syntaxHighlighting(classHighlighter),
        EditorState.tabSize.of(2),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        errorLineField,
        labelSlot.of(contentAttributes()),
        languageSlot.of([]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) code.value = update.state.doc.toString()
        }),
      ],
    }),
  })
  ready.value = true
  if (props.errorLine !== null) view.dispatch({ effects: setErrorLine.of(props.errorLine) })

  // The colouring for the language is fetched separately; the editor works without it meanwhile.
  const support = await languageOf(props.language).editorSupport()
  view?.dispatch({ effects: languageSlot.reconfigure(support) })
})

onBeforeUnmount(() => {
  view?.destroy()
  view = null
})

// The code changed from outside (a reset, or a draft loaded): put it in the
// editor as one change, so that Undo brings the old code back.
watch(code, (text) => {
  if (!view || text === view.state.doc.toString()) return
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } })
})

watch(
  () => props.errorLine,
  (line) => view?.dispatch({ effects: setErrorLine.of(line) }),
)

watch(
  () => props.label,
  () => view?.dispatch({ effects: labelSlot.reconfigure(contentAttributes()) }),
)

/** Puts the keyboard in the editor, at the start of a line if one is given. */
function focus(line = null) {
  if (!view) return
  if (line !== null && line >= 1 && line <= view.state.doc.lines) {
    const position = view.state.doc.line(line).from
    view.dispatch({ selection: { anchor: position }, effects: EditorView.scrollIntoView(position, { y: 'center' }) })
  }
  view.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="code-editor">
    <div ref="host" class="code-editor-host" :class="{ 'is-ready': ready }">
      <!-- Until the editor has started, show the code as it is, so nothing jumps. -->
      <pre v-if="!ready" class="code-editor-waiting" aria-hidden="true">{{ code }}</pre>
    </div>
    <p :id="hintId" class="code-editor-hint mono">Tab indents a line. To leave the editor with the keyboard, press Esc, then Tab.</p>
  </div>
</template>

<style>
/*
  Not scoped: CodeMirror builds its own elements, which scoped styles cannot
  reach. Every rule starts from .code-editor, so nothing leaks out.
*/
/* One column that may be narrower than the longest line: long lines scroll inside the editor. */
.code-editor {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-2);
  min-inline-size: 0;
}

.code-editor-host {
  --focus: var(--focus-on-dark);

  position: relative;
  min-inline-size: 0;
  border: var(--border);
  box-shadow: var(--shadow-accent);
  background: var(--code-surface);
  color: var(--code-text);
}

.code-editor-waiting {
  min-block-size: 12rem;
  margin: 0;
  padding: var(--space-3) var(--space-4) var(--space-3) var(--space-8);
  overflow-x: auto;
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
}

.code-editor .cm-editor {
  min-block-size: 12rem;
  max-block-size: 34rem;
  background: var(--code-surface);
  color: var(--code-text);
  font-size: var(--font-size-sm);
}

.code-editor .cm-editor.cm-focused {
  outline: var(--focus-width) solid var(--focus);
  outline-offset: calc(-1 * var(--focus-width));
}

.code-editor .cm-scroller {
  font-family: var(--font-mono);
  line-height: var(--leading-code);
}

.code-editor .cm-content {
  padding-block: var(--space-3);
  caret-color: var(--code-marker);
}

.code-editor .cm-cursor,
.code-editor .cm-dropCursor {
  border-inline-start: var(--border-base) solid var(--code-marker);
}

.code-editor .cm-gutters {
  border-inline-end: var(--border-thin) solid var(--code-line);
  background: var(--code-surface);
  color: var(--code-comment);
}

.code-editor .cm-lineNumbers .cm-gutterElement {
  min-inline-size: 2.5ch;
  padding-inline: var(--space-2) var(--space-3);
}

.code-editor .cm-activeLine,
.code-editor .cm-activeLineGutter {
  background: var(--code-line);
}

.code-editor .cm-selectionBackground,
.code-editor .cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground {
  background: var(--editor-selection);
}

.code-editor .cm-matchingBracket {
  outline: var(--border-thin) solid var(--code-marker);
  background: transparent;
}

/* The line an error was reported on: a bar in the margin and a tint, so it does not rely on colour alone. */
.code-editor .cm-error-line {
  background: var(--editor-error);
  box-shadow: inset var(--border-thick) 0 0 var(--code-marker);
}

.code-editor .tok-keyword {
  color: var(--code-keyword);
}

.code-editor .tok-string,
.code-editor .tok-string2 {
  color: var(--code-string);
}

.code-editor .tok-number {
  color: var(--code-number);
}

.code-editor .tok-bool,
.code-editor .tok-atom {
  color: var(--code-literal);
}

.code-editor .tok-comment {
  color: var(--code-comment);
  font-style: italic;
}

.code-editor .tok-punctuation,
.code-editor .tok-operator {
  color: var(--code-punctuation);
}

.code-editor-hint {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}
</style>
