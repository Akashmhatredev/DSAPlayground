<script setup>
import StyleguideSection from './StyleguideSection.vue'
import StyleguideSpecimen from './StyleguideSpecimen.vue'

const primitives = [
  {
    name: 'stack',
    classes: 'stack',
    note: 'Children one under another with even gaps. Add stack-tight, stack-loose or stack-section to change the gap.',
    boxes: 3,
  },
  {
    name: 'cluster',
    classes: 'cluster',
    note: 'Children side by side, wrapping onto new lines when they run out of room.',
    boxes: 5,
  },
  {
    name: 'grid-auto',
    classes: 'grid-auto',
    note: 'As many equal columns as fit. Set --grid-min to the narrowest a column may be.',
    boxes: 4,
  },
  {
    name: 'split',
    classes: 'split',
    note: 'Two unequal columns, the asymmetric layout the design leans on. They fold into one column on narrow screens. split-reverse puts the narrow column first.',
    boxes: 2,
  },
]

const offsets = [
  { name: 'tilt-left', note: 'A slight lean to the left.' },
  { name: 'tilt-right', note: 'A slight lean to the right.' },
  { name: 'shift-right', note: 'Pushed off the main column line.' },
  { name: 'overlap-up', note: 'Pulled up over whatever comes before it.' },
]
</script>

<template>
  <StyleguideSection id="layout" index="05" title="Layout">
    <template #intro>
      <p>
        A handful of small classes arrange everything, so no page invents its own spacing rules.
        A second handful breaks the grid on purpose: a tilt here, an overlap there, so pages look
        made by hand instead of stamped from a template.
      </p>
    </template>

    <StyleguideSpecimen v-for="primitive in primitives" :key="primitive.name" :title="`.${primitive.name}`" :note="primitive.note">
      <div :class="primitive.classes">
        <div v-for="box in primitive.boxes" :key="box" class="box label">{{ box }}</div>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen title="Breaking the grid" note="Use these sparingly, and never on long text.">
      <div class="offsets">
        <div class="box box-base label">a plain block</div>
        <div v-for="offset in offsets" :key="offset.name" class="box box-offset" :class="offset.name">
          <code>.{{ offset.name }}</code>
          <span class="text-soft">{{ offset.note }}</span>
        </div>
      </div>
    </StyleguideSpecimen>
  </StyleguideSection>
</template>

<style scoped>
.box {
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  background: var(--state-info);
}

.offsets {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.box-base {
  max-inline-size: 24rem;
  background: var(--surface-sunk);
}

.box-offset {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  max-inline-size: 24rem;
  box-shadow: var(--shadow-sm);
  background: var(--highlight);
  font-size: var(--font-size-sm);
}
</style>
