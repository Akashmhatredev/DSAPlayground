<script setup>
import { computed } from 'vue'
import { GROWTH_RATES, growthById } from '@/utils/growth'

// Names a growth rate: its everyday name, how it is written, and a small
// meter that fills up as the growth gets faster. The meter says with its
// length what the darkening colour says, so nothing depends on colour alone.
const props = defineProps({
  /** The id of a growth rate from src/utils/growth.js, such as 'linear'. */
  growth: { type: String, required: true },
})

const rate = computed(() => growthById(props.growth))
const places = GROWTH_RATES.length
</script>

<template>
  <span v-if="rate" class="growth" :data-growth="rate.id">
    <span class="growth-meter" aria-hidden="true">
      <span
        v-for="place in places"
        :key="place"
        class="growth-pip"
        :class="{ 'is-on': place <= rate.rank }"
        :style="place <= rate.rank ? { background: `var(--growth-${rate.id})` } : undefined"
      ></span>
    </span>
    <span class="growth-name">{{ rate.name }}</span>
    {{ ' ' }}
    <span class="growth-notation mono">{{ rate.notation }}</span>
    <span class="sr-only">, growth rate {{ rate.rank }} of {{ places }}, where 1 is the slowest growth</span>
  </span>
</template>

<style scoped>
.growth {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1) var(--space-2);
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--surface-raised);
  /* Its own ink and lettering, whatever it sits inside: a table heading is cream on ink and in capitals. */
  color: var(--text);
  font-family: var(--font-text);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
  letter-spacing: normal;
  line-height: var(--leading-heading);
  text-transform: none;
  white-space: nowrap;
}

.growth-meter {
  display: inline-flex;
  align-items: flex-end;
  gap: var(--border-thin);
}

/* Seven pips, each a little taller than the last, like a signal meter. */
.growth-pip {
  inline-size: var(--space-1);
  block-size: var(--space-2);
  border: var(--border-thin) solid var(--line);
  background: var(--surface-raised);
}

.growth-pip:nth-child(n + 3) {
  block-size: var(--space-3);
}

.growth-pip:nth-child(n + 5) {
  block-size: var(--space-4);
}

.growth-notation {
  padding-inline-start: var(--space-2);
  border-inline-start: var(--border-light);
  font-family: var(--font-mono);
  font-weight: var(--weight-medium);
}
</style>
