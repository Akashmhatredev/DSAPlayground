<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  /** primary: the one main action. secondary: everything else. ghost: low-key actions. */
  variant: {
    type: String,
    default: 'secondary',
    validator: (variant) => ['primary', 'secondary', 'ghost'].includes(variant),
  },
  size: {
    type: String,
    default: 'md',
    validator: (size) => ['sm', 'md'].includes(size),
  },
  /** A route to go to. Renders a router link instead of a button. */
  to: { type: [String, Object], default: null },
  /** A plain address to go to. Renders an ordinary link. */
  href: { type: String, default: null },
  /** The button type, when it is a real button. */
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false },
  /** For on/off buttons: true or false. Leave unset for ordinary buttons. */
  pressed: { type: Boolean, default: undefined },
})

const isLink = computed(() => Boolean(props.to || props.href))

// A link cannot be disabled the way a button can, so a disabled link is
// rendered without a destination and announced as an unavailable link.
const tag = computed(() => {
  if (!isLink.value) return 'button'
  if (props.disabled || props.href) return 'a'
  return RouterLink
})

const attributes = computed(() => {
  if (!isLink.value) {
    return {
      type: props.type,
      disabled: props.disabled,
      'aria-pressed': props.pressed === undefined ? undefined : String(props.pressed),
    }
  }
  if (props.disabled) return { role: 'link', 'aria-disabled': 'true' }
  return props.href ? { href: props.href } : { to: props.to }
})
</script>

<template>
  <component
    :is="tag"
    class="button"
    :class="[`button-${variant}`, `button-${size}`]"
    v-bind="attributes"
  >
    <slot />
  </component>
</template>

<style scoped>
.button {
  --button-surface: var(--surface-raised);
  --button-text: var(--text);

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-block-size: var(--size-control);
  padding: var(--space-2) var(--space-5);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--button-surface);
  color: var(--button-text);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
  letter-spacing: var(--tracking-label);
  line-height: var(--leading-heading);
  text-align: center;
  text-decoration: none;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    translate var(--duration-fast) var(--ease-step),
    box-shadow var(--duration-fast) var(--ease-step);
}

/* Hover lifts the button off the page; pressing pushes it flat. */
.button:hover {
  translate: calc(-1 * var(--offset-sm)) calc(-1 * var(--offset-sm));
  box-shadow: var(--shadow-md);
  background: var(--button-surface);
  color: var(--button-text);
}

.button:active {
  translate: var(--offset-sm) var(--offset-sm);
  box-shadow: none;
}

.button-primary {
  --button-surface: var(--accent);
}

.button-ghost {
  --button-surface: transparent;

  border-color: transparent;
  box-shadow: none;
  text-decoration: underline;
  text-decoration-thickness: var(--border-thin);
  text-underline-offset: var(--space-1);
}

.button-ghost:hover,
.button-ghost:active {
  --button-surface: var(--highlight);

  translate: none;
  border-color: var(--line);
  box-shadow: none;
}

.button-sm {
  min-block-size: 0;
  padding: var(--space-2) var(--space-3);
  font-size: var(--font-size-xs);
}

/* Under a finger even a small button needs the full target, however small it is drawn with a mouse. */
@media (pointer: coarse) {
  .button-sm {
    min-block-size: var(--size-control);
  }
}

/* An on/off button that is on stays pressed in, in ink. */
.button[aria-pressed='true'] {
  --button-surface: var(--surface-inverse);
  --button-text: var(--text-inverse);

  translate: var(--offset-sm) var(--offset-sm);
  border-color: var(--line);
  box-shadow: none;
}

.button:disabled,
.button[aria-disabled='true'] {
  --button-surface: var(--surface-sunk);
  --button-text: var(--text-soft);

  translate: none;
  border-style: dashed;
  border-color: var(--line);
  box-shadow: none;
  text-decoration: none;
  cursor: not-allowed;
}
</style>
