<script setup>
import { contrastPairs } from '@/styles/contrast-pairs'
import { contrastGrade, contrastRatio, isHexColor } from '@/utils/contrast'
import { resolveToken, tokenGroup } from '@/utils/tokens'
import { tokens } from './designTokens'
import StyleguideSection from './StyleguideSection.vue'
import StyleguideSpecimen from './StyleguideSpecimen.vue'

const ink = resolveToken(tokens, '--color-ink')
const paper = resolveToken(tokens, '--color-paper')

// The raw palette, each colour measured against ink and against paper.
const palette = tokenGroup(tokens, '--color-').map((token) => {
  const onInk = contrastRatio(token.resolved, ink)
  const onPaper = contrastRatio(token.resolved, paper)
  return {
    ...token,
    title: token.name.replace('--color-', '').replaceAll('-', ' '),
    onInk: onInk.toFixed(2),
    onPaper: onPaper.toFixed(2),
    // Label each swatch in whichever of ink or paper reads better on it.
    labelColour: onInk > onPaper ? 'var(--color-ink)' : 'var(--color-paper-raised)',
  }
})

const roleGroups = [
  { title: 'Surfaces', prefix: '--surface-' },
  { title: 'Text', prefix: '--text' },
  { title: 'Accents and lines', names: ['--accent', '--accent-2', '--highlight', '--line', '--focus', '--focus-on-dark'] },
  { title: 'States', prefix: '--state-' },
  { title: 'Code', prefix: '--code-' },
].map(({ title, prefix, names }) => ({
  title,
  roles: (names ?? [...tokens.keys()].filter((name) => name.startsWith(prefix))).map((name) => ({
    name,
    value: tokens.get(name),
  })),
}))

const visualizerStates = ['idle', 'active', 'compare', 'done', 'found', 'discarded']

// Every allowed foreground and background pair with its measured contrast.
const pairs = contrastPairs.map((pair) => {
  const ratio = contrastRatio(
    resolveToken(tokens, pair.foreground),
    resolveToken(tokens, pair.background),
  )
  return { ...pair, ratio: ratio.toFixed(2), grade: contrastGrade(ratio), passes: ratio >= pair.min }
})

const allPass = pairs.every((pair) => pair.passes)
const hexCount = palette.filter((token) => isHexColor(token.resolved)).length
</script>

<template>
  <StyleguideSection id="colour" index="02" title="Colour">
    <template #intro>
      <p>
        Warm cream paper, near-black ink, electric orange and cobalt blue, with green, red and
        yellow for meaning. Bright fills carry ink text and always sit inside an ink border. Every
        colour reaches the page through a variable, and every allowed pairing is measured below.
      </p>
    </template>

    <StyleguideSpecimen
      title="Palette"
      :note="`The ${hexCount} raw colours. Components use the roles further down, not these names.`"
    >
      <ul class="swatches grid-auto">
        <li v-for="token in palette" :key="token.name" class="swatch">
          <div class="swatch-chip" :style="{ background: `var(${token.name})`, color: token.labelColour }">
            <span class="swatch-title">{{ token.title }}</span>
          </div>
          <dl class="swatch-facts">
            <div>
              <dt class="sr-only">Variable</dt>
              <dd><code>{{ token.name }}</code></dd>
            </div>
            <div>
              <dt class="sr-only">Value</dt>
              <dd class="mono">{{ token.resolved }}</dd>
            </div>
            <div>
              <dt class="label">vs ink</dt>
              <dd class="mono">{{ token.onInk }}</dd>
            </div>
            <div>
              <dt class="label">vs paper</dt>
              <dd class="mono">{{ token.onPaper }}</dd>
            </div>
          </dl>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="Roles"
      note="What components actually ask for. A role names a job, such as the page surface or link text, and points at a palette colour."
    >
      <div class="grid-auto roles">
        <div v-for="group in roleGroups" :key="group.title">
          <h4 class="label role-heading">{{ group.title }}</h4>
          <ul class="role-list">
            <li v-for="role in group.roles" :key="role.name" class="role">
              <span class="role-chip" :style="{ background: `var(${role.name})` }" />
              <span class="role-text">
                <code>{{ role.name }}</code>
                <span class="role-value text-soft">{{ role.value }}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="Visualizer states"
      note="The colours every visualizer will share, so orange always means the item being worked on and green always means finished."
    >
      <ul class="viz-row">
        <li
          v-for="(state, position) in visualizerStates"
          :key="state"
          class="viz-cell"
          :style="{ background: `var(--viz-${state})`, color: `var(--viz-on-${state})` }"
        >
          <span class="viz-value">{{ (position + 3) * 7 }}</span>
          <span class="label">{{ state }}</span>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="Contrast"
      note="Text needs a contrast ratio of at least 4.5 to 1 against its background, and borders and focus rings at least 3 to 1. These are the WCAG 2.1 AA thresholds. A test fails the build if any pair below drops under its threshold."
    >
      <p class="contrast-summary">
        <strong v-if="allPass">All {{ pairs.length }} allowed pairs pass.</strong>
        <strong v-else>Some pairs fail. See the table.</strong>
      </p>
      <details class="contrast-details">
        <summary class="label">Show all {{ pairs.length }} pairs</summary>
        <div class="scroll-x" tabindex="0" role="region" aria-label="Contrast table">
          <table>
            <thead>
              <tr>
                <th scope="col">Used for</th>
                <th scope="col">Sample</th>
                <th scope="col">Foreground</th>
                <th scope="col">Background</th>
                <th scope="col">Ratio</th>
                <th scope="col">Needs</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="pair in pairs" :key="`${pair.foreground}/${pair.background}`">
                <td>{{ pair.use }}</td>
                <td>
                  <span
                    v-if="pair.min >= 4.5"
                    class="contrast-sample"
                    :style="{ background: `var(${pair.background})`, color: `var(${pair.foreground})` }"
                  >
                    Aa 01
                  </span>
                  <span v-else class="contrast-sample" :style="{ background: `var(${pair.background})` }">
                    <span class="contrast-shape" :style="{ background: `var(${pair.foreground})` }" />
                    <span class="sr-only">Shown as a shape, not text</span>
                  </span>
                </td>
                <td><code>{{ pair.foreground }}</code></td>
                <td><code>{{ pair.background }}</code></td>
                <td>{{ pair.ratio }}</td>
                <td>{{ pair.min }}</td>
                <td>{{ pair.passes ? `Pass (${pair.grade})` : 'Fail' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </StyleguideSpecimen>
  </StyleguideSection>
</template>

<style scoped>
.swatches,
.role-list,
.viz-row {
  margin: 0;
  padding: 0;
  list-style: none;
}

.swatches {
  --grid-min: 11rem;
}

.swatch {
  margin: 0;
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
}

.swatch-chip {
  display: flex;
  align-items: flex-end;
  block-size: var(--space-9);
  padding: var(--space-2) var(--space-3);
  border-block-end: var(--border);
}

.swatch-title {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
  text-transform: capitalize;
}

.swatch-facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-1) var(--space-3);
  margin: 0;
  padding: var(--space-3);
}

.swatch-facts > div:nth-child(-n + 2) {
  grid-column: 1 / -1;
}

.swatch-facts dd {
  margin: 0;
}

.swatch-facts code {
  font-size: var(--font-size-xs);
}

.roles {
  --grid-min: 17rem;
}

.role-heading {
  margin-block-end: var(--space-3);
}

.role {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin: 0 0 var(--space-2);
}

.role-chip {
  flex: none;
  inline-size: var(--space-5);
  block-size: var(--space-5);
  border: var(--border-light);
}

.role-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-inline-size: 0;
  font-size: var(--font-size-sm);
}

.role-value {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  overflow-wrap: anywhere;
}

.viz-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.viz-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  min-inline-size: var(--space-9);
  margin: 0;
  padding: var(--space-3);
  border: var(--border);
  box-shadow: var(--shadow-sm);
}

.viz-value {
  font-family: var(--font-mono);
  font-size: var(--font-size-lg);
  font-weight: var(--weight-bold);
  line-height: var(--leading-heading);
}

.contrast-summary {
  margin-block-end: var(--space-3);
}

.contrast-details summary {
  display: inline-block;
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
  cursor: pointer;
}

.contrast-details[open] summary {
  margin-block-end: var(--space-4);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.contrast-sample {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  font-family: var(--font-mono);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.contrast-shape {
  display: block;
  inline-size: var(--space-7);
  block-size: var(--space-2);
  margin-block: var(--space-2);
}
</style>
