<script setup>
import { onMounted, ref, useId, watch } from 'vue'
import BaseIcon from './BaseIcon.vue'

defineProps({
  /** The dialog's heading. It also names the dialog for screen readers. */
  title: { type: String, required: true },
  closeLabel: { type: String, default: 'Close' },
})

/** Whether the dialog is showing. Use with v-model:open. */
const open = defineModel('open', { type: Boolean, default: false })

const titleId = useId()
const dialog = ref(null)
let opener = null

// The native <dialog> does the hard parts: it traps focus, makes the rest of
// the page inert and closes on Escape. This keeps it in step with `open`.
function sync(shouldOpen) {
  const element = dialog.value
  if (!element) return

  if (shouldOpen && !element.open) {
    opener = document.activeElement
    element.showModal()
  } else if (!shouldOpen && element.open) {
    element.close()
  }
}

// Runs however the dialog was closed: the close button, Escape, a click on the
// backdrop, or the parent setting `open` to false.
function onClose() {
  open.value = false
  // Hand focus back to whatever opened the dialog.
  if (opener?.isConnected) opener.focus()
  opener = null
}

function onBackdropClick(event) {
  // The frame covers the whole dialog box, so a click whose target is the
  // dialog element itself landed outside it, on the backdrop.
  if (event.target === dialog.value) open.value = false
}

watch(open, sync, { flush: 'post' })
onMounted(() => sync(open.value))
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    :aria-labelledby="titleId"
    @close="onClose"
    @cancel.prevent="open = false"
    @click="onBackdropClick"
  >
    <div class="dialog-frame">
      <header class="dialog-head">
        <h2 :id="titleId" class="dialog-title">{{ title }}</h2>
        <button class="dialog-close" type="button" :aria-label="closeLabel" @click="open = false">
          <BaseIcon name="close" />
        </button>
      </header>

      <div class="dialog-body">
        <slot />
      </div>

      <footer v-if="$slots.actions" class="dialog-actions">
        <slot name="actions" />
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  inline-size: min(var(--size-dialog), 100% - 2 * var(--gutter));
  max-block-size: calc(100% - 2 * var(--gutter));
  padding: 0;
  border: var(--border-heavy);
  box-shadow: var(--shadow-lg);
  background: var(--surface-raised);
  color: var(--text);
}

.dialog::backdrop {
  background: var(--overlay);
}

.dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-3) var(--space-3) var(--space-5);
  border-block-end: var(--border);
  background: var(--highlight);
}

.dialog-title {
  margin: 0;
  font-size: var(--font-size-lg);
  font-stretch: normal;
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}

.dialog-close {
  display: grid;
  flex: none;
  place-items: center;
  inline-size: var(--size-control);
  block-size: var(--size-control);
  padding: 0;
  border: var(--border);
  background: var(--surface-raised);
  cursor: pointer;
}

.dialog-close:hover {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.dialog-body {
  padding: var(--space-5);
}

.dialog-body > :deep(:last-child) {
  margin-block-end: 0;
}

.dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-block-start: var(--border-dashed);
}
</style>
