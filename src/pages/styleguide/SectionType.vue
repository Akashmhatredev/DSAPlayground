<script setup>
import { tokenGroup } from '@/utils/tokens'
import { tokens } from './designTokens'
import StyleguideSection from './StyleguideSection.vue'
import StyleguideSpecimen from './StyleguideSpecimen.vue'

// The first name in a font stack is the typeface; the rest are fallbacks.
const firstFamily = (stack) => stack.split(',')[0].replaceAll("'", '').replace(' Variable', '')

const families = [
  {
    token: '--font-display',
    job: 'Headlines. Heavy and slightly condensed, set tight.',
    sample: 'Sort it out.',
  },
  {
    token: '--font-text',
    job: 'Everything you read. Built for legibility: 1, l and I never look alike.',
    sample: 'An algorithm is a list of exact steps for solving a problem.',
  },
  {
    token: '--font-mono',
    job: 'Code and technical labels. Every character is the same width.',
    sample: 'const total = items[0] + items[1]',
  },
  {
    token: '--font-hand',
    job: 'Annotations only: notes scribbled onto a diagram.',
    sample: 'look here first!',
  },
].map((family) => ({ ...family, name: firstFamily(tokens.get(family.token)) }))

// Largest first, as a type specimen is usually read.
const sizes = tokenGroup(tokens, '--font-size-').reverse()
const weights = tokenGroup(tokens, '--weight-')
</script>

<template>
  <StyleguideSection id="type" index="03" title="Type">
    <template #intro>
      <p>
        Four typefaces, each with one job. All of them are served from this site, so no request
        goes to a font service. Sizes come from a fixed scale; the three largest grow with the
        width of the screen.
      </p>
    </template>

    <StyleguideSpecimen title="Typefaces">
      <ul class="families grid-auto">
        <li v-for="family in families" :key="family.token" class="family">
          <p class="family-sample" :style="{ fontFamily: `var(${family.token})` }">{{ family.sample }}</p>
          <p class="family-name">{{ family.name }}</p>
          <p class="family-job text-soft">{{ family.job }}</p>
          <code>{{ family.token }}</code>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen title="Scale" note="Use a size from the scale; never type a size by hand.">
      <ul class="scale">
        <li v-for="size in sizes" :key="size.name" class="scale-row">
          <span class="scale-meta">
            <code>{{ size.name }}</code>
            <span class="mono text-soft">{{ size.value }}</span>
          </span>
          <span class="scale-sample" :style="{ fontSize: `var(${size.name})` }">Find the largest</span>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen title="Weights">
      <ul class="weights cluster">
        <li v-for="weight in weights" :key="weight.name" class="weight">
          <span class="weight-sample" :style="{ fontWeight: `var(${weight.name})` }">Aa</span>
          <code>{{ weight.name }}</code>
          <span class="mono text-soft">{{ weight.value }}</span>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen title="Text helpers" note="Classes for the recurring kinds of text.">
      <div class="stack">
        <p class="display helper-display">Display</p>
        <p class="lead">Lead: the one sentence that opens a page.</p>
        <p class="label">Label: a monospaced technical label</p>
        <p class="hand">Hand: a note scribbled in afterwards</p>
        <p class="prose">
          Prose keeps running text to a readable width. Inside it, <a href="#type">links</a>,
          <strong>strong words</strong>, <mark>highlighted words</mark>, <code>inline code</code>
          and keys like <kbd>Space</kbd> each have their own look.
        </p>
      </div>
    </StyleguideSpecimen>
  </StyleguideSection>
</template>

<style scoped>
.families,
.scale,
.weights {
  margin: 0;
  padding: 0;
  list-style: none;
}

.families {
  --grid-min: 15rem;
}

.family {
  margin: 0;
  padding: var(--space-4);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
}

.family-sample {
  min-block-size: 3lh;
  margin-block-end: var(--space-3);
  font-size: var(--font-size-lg);
  font-weight: var(--weight-bold);
  line-height: var(--leading-heading);
}

.family-name {
  margin-block-end: var(--space-1);
  font-weight: var(--weight-bold);
}

.family-job {
  margin-block-end: var(--space-3);
  font-size: var(--font-size-sm);
}

.scale-row {
  display: grid;
  grid-template-columns: minmax(0, 14rem) minmax(0, 1fr);
  align-items: baseline;
  gap: var(--space-2) var(--space-5);
  margin: 0;
  padding-block: var(--space-3);
  border-block-end: var(--border-dashed);
}

.scale-row:last-child {
  border-block-end: 0;
}

.scale-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  font-size: var(--font-size-sm);
}

.scale-meta .mono {
  overflow-wrap: anywhere;
}

.scale-sample {
  overflow: hidden;
  font-family: var(--font-display);
  font-stretch: var(--stretch-display);
  font-weight: var(--weight-black);
  line-height: var(--leading-display);
  letter-spacing: var(--tracking-display);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 40rem) {
  .scale-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

.weights {
  --cluster-gap: var(--space-5);
}

.weight {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  margin: 0;
}

.weight-sample {
  font-size: var(--font-size-xl);
  line-height: var(--leading-heading);
}

.helper-display {
  overflow-wrap: anywhere;
}
</style>
