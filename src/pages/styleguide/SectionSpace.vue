<script setup>
import { tokenGroup } from '@/utils/tokens'
import { tokens } from './designTokens'
import StyleguideSection from './StyleguideSection.vue'
import StyleguideSpecimen from './StyleguideSpecimen.vue'

const spaces = tokenGroup(tokens, '--space-')
const borders = ['--border-light', '--border', '--border-heavy', '--border-dashed']
const shadows = tokenGroup(tokens, '--shadow-')
const tilts = tokenGroup(tokens, '--tilt-')
const durations = tokenGroup(tokens, '--duration-')
</script>

<template>
  <StyleguideSection id="space" index="04" title="Space, edges and motion">
    <template #intro>
      <p>
        Spacing comes from one scale. Edges are thick ink lines with square corners. Shadows are
        hard offsets with no blur, as if a second sheet lay underneath. Movement is short and
        stepped, like stop-motion, and it stops entirely when a learner asks their device for less
        motion.
      </p>
    </template>

    <StyleguideSpecimen title="Spacing scale">
      <ul class="spaces">
        <li v-for="space in spaces" :key="space.name" class="space-row">
          <code>{{ space.name }}</code>
          <span class="mono text-soft">{{ space.value }}</span>
          <span class="space-bar" :style="{ inlineSize: `var(${space.name})` }" />
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen title="Borders">
      <ul class="tiles grid-auto">
        <li v-for="border in borders" :key="border" class="tile" :style="{ border: `var(${border})` }">
          <code>{{ border }}</code>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen title="Shadows" note="A shadow is always paired with a border.">
      <ul class="tiles grid-auto shadows">
        <li
          v-for="shadow in shadows"
          :key="shadow.name"
          class="tile tile-bordered"
          :style="{ boxShadow: `var(${shadow.name})` }"
        >
          <code>{{ shadow.name }}</code>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="Tilt"
      note="A slight rotation for labels, notes and the occasional card. Never for long text."
    >
      <ul class="tiles grid-auto">
        <li
          v-for="tilt in tilts"
          :key="tilt.name"
          class="tile tile-bordered"
          :style="{ rotate: `var(${tilt.name})` }"
        >
          <code>{{ tilt.name }}</code>
          <span class="mono text-soft">{{ tilt.value }}</span>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="Motion"
      note="Hover over a block or move keyboard focus onto it. Each one shifts in three quick steps over its duration."
    >
      <ul class="tiles grid-auto">
        <li v-for="duration in durations" :key="duration.name" class="motion-item">
          <button class="tile tile-bordered motion-tile" type="button" :style="{ transitionDuration: `var(${duration.name})` }">
            <code>{{ duration.name }}</code>
            <span class="mono text-soft">{{ duration.value }}</span>
          </button>
        </li>
      </ul>
    </StyleguideSpecimen>
  </StyleguideSection>
</template>

<style scoped>
.spaces,
.tiles {
  margin: 0;
  padding: 0;
  list-style: none;
}

.space-row {
  display: grid;
  grid-template-columns: 7rem 4rem minmax(0, 1fr);
  align-items: center;
  justify-items: start;
  gap: var(--space-3);
  margin: 0 0 var(--space-2);
  font-size: var(--font-size-sm);
}

.space-bar {
  max-inline-size: 100%;
  block-size: var(--space-4);
  border: var(--border-light);
  background: var(--accent);
}

.tiles {
  --grid-min: 12rem;
  --grid-gap: var(--space-6);
}

.tile {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  margin: 0;
  padding: var(--space-4);
  background: var(--surface-raised);
  font-size: var(--font-size-sm);
  text-align: start;
}

.tile-bordered {
  border: var(--border);
}

.motion-item {
  margin: 0;
}

.motion-tile {
  inline-size: 100%;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition-property: translate, box-shadow;
  transition-timing-function: var(--ease-step);
}

.motion-tile:hover,
.motion-tile:focus-visible {
  translate: calc(-1 * var(--offset-md)) calc(-1 * var(--offset-md));
  box-shadow: var(--shadow-lg);
}
</style>
