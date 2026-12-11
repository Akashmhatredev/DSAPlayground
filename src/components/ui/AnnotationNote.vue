<script setup>
defineProps({
  /** Which way the arrow points from the note, toward the thing it explains. */
  arrow: {
    type: String,
    default: 'left',
    validator: (arrow) => ['left', 'right', 'up', 'down', 'none'].includes(arrow),
  },
  tone: {
    type: String,
    default: 'ink',
    validator: (tone) => ['ink', 'accent', 'cobalt'].includes(tone),
  },
  /** Leans the handwriting a little, as a real scribbled note would. */
  tilt: {
    type: String,
    default: 'left',
    validator: (tilt) => ['left', 'right', 'none'].includes(tilt),
  },
})
</script>

<template>
  <span class="annotation" :class="[`annotation-${arrow}`, `annotation-${tone}`, `annotation-tilt-${tilt}`]">
    <!-- The arrow is decoration: the note's words carry the meaning. -->
    <svg
      v-if="arrow !== 'none'"
      class="annotation-arrow"
      viewBox="0 0 64 40"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M60 31C46 35 27 31 9 13" />
      <path d="M8 26 7.500 11.500 21 15" />
    </svg>
    <span class="annotation-text hand"><slot /></span>
  </span>
</template>

<style scoped>
.annotation {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text);
}

.annotation-accent {
  color: var(--text-accent);
}

.annotation-cobalt {
  color: var(--text-link);
}

.annotation-text {
  font-size: var(--font-size-base);
  line-height: var(--leading-heading);
}

.annotation-tilt-left .annotation-text {
  rotate: var(--tilt-left);
}

.annotation-tilt-right .annotation-text {
  rotate: var(--tilt-right);
}

/* Drawn once pointing up and to the left, then turned for the other directions. */
.annotation-arrow {
  flex: none;
  inline-size: var(--space-7);
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.annotation-right {
  flex-direction: row-reverse;
}

.annotation-right .annotation-arrow {
  scale: -1 1;
}

.annotation-up {
  flex-direction: column;
  align-items: flex-start;
}

.annotation-up .annotation-arrow {
  rotate: 40deg;
}

.annotation-down {
  flex-direction: column-reverse;
  align-items: flex-start;
}

.annotation-down .annotation-arrow {
  scale: 1 -1;
  rotate: -40deg;
}
</style>
