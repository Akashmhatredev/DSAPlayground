<script setup>
import { computed } from 'vue'
import { icons } from './icons'

const props = defineProps({
  /** Which icon to draw. See icons.js for the list. */
  name: {
    type: String,
    required: true,
    validator: (name) => Object.hasOwn(icons, name),
  },
  size: {
    type: String,
    default: 'md',
    validator: (size) => ['sm', 'md', 'lg'].includes(size),
  },
  /**
   * What the icon means, for screen readers. Leave it empty when the icon sits
   * beside text that already says the same thing; it is then hidden from them.
   */
  label: { type: String, default: '' },
})

const icon = computed(() => icons[props.name])
</script>

<template>
  <svg
    v-if="icon"
    class="icon"
    :class="[`icon-${size}`, { 'icon-filled': icon.filled }]"
    viewBox="0 0 24 24"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <path :d="icon.d" />
  </svg>
</template>

<style scoped>
.icon {
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: square;
  stroke-linejoin: miter;
}

.icon-filled {
  fill: currentColor;
  stroke: none;
}

.icon-sm {
  inline-size: var(--size-icon-sm);
  block-size: var(--size-icon-sm);
}

.icon-md {
  inline-size: var(--size-icon-md);
  block-size: var(--size-icon-md);
}

.icon-lg {
  inline-size: var(--size-icon-lg);
  block-size: var(--size-icon-lg);
}
</style>
