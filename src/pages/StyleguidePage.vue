<script setup>
import AnnotationNote from '@/components/ui/AnnotationNote.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import SectionBrand from './styleguide/SectionBrand.vue'
import SectionColour from './styleguide/SectionColour.vue'
import SectionComponents from './styleguide/SectionComponents.vue'
import SectionLayout from './styleguide/SectionLayout.vue'
import SectionSpace from './styleguide/SectionSpace.vue'
import SectionType from './styleguide/SectionType.vue'

// The in-page contents list. Each entry matches the id of a section below.
const sections = [
  { id: 'brand', index: '01', title: 'Brand' },
  { id: 'colour', index: '02', title: 'Colour' },
  { id: 'type', index: '03', title: 'Type' },
  { id: 'space', index: '04', title: 'Space, edges and motion' },
  { id: 'layout', index: '05', title: 'Layout' },
  { id: 'components', index: '06', title: 'Components' },
]
</script>

<template>
  <div class="container stack stack-section styleguide">
    <header class="split styleguide-intro">
      <div>
        <BaseTag class="tilt-left" tone="accent">Design system</BaseTag>
        <h1 class="display styleguide-title">Styleguide</h1>
        <p class="lead prose">
          Everything DSA Playground is drawn with: the colours, the type, the spacing and the
          building blocks. Pages are assembled from what is on this page and nothing else.
        </p>
        <AnnotationNote arrow="right" tone="cobalt" tilt="right">jump to a section</AnnotationNote>
      </div>

      <nav class="styleguide-contents" aria-label="Styleguide sections">
        <h2 class="label styleguide-contents-title">On this page</h2>
        <ol class="styleguide-list">
          <li v-for="section in sections" :key="section.id">
            <a :href="`#${section.id}`">
              <span class="label" aria-hidden="true">{{ section.index }}</span>
              {{ section.title }}
            </a>
          </li>
        </ol>
      </nav>
    </header>

    <SectionBrand />
    <SectionColour />
    <SectionType />
    <SectionSpace />
    <SectionLayout />
    <SectionComponents />
  </div>
</template>

<style scoped>
.styleguide-title {
  margin-block: var(--space-4) var(--space-5);
}

.styleguide-contents {
  padding: var(--space-5);
  border: var(--border);
  box-shadow: var(--shadow-accent);
  background: var(--surface-raised);
  rotate: var(--tilt-right);
}

.styleguide-contents-title {
  margin-block-end: var(--space-3);
  font-family: var(--font-mono);
  font-stretch: normal;
}

.styleguide-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.styleguide-list li {
  margin: 0;
  border-block-end: var(--border-dashed);
}

.styleguide-list li:last-child {
  border-block-end: 0;
}

.styleguide-list a {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  padding-block: var(--space-2);
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  text-decoration: none;
}
</style>
