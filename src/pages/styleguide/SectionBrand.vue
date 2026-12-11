<script setup>
import BrandMark from '@/components/brand/BrandMark.vue'
import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import AnnotationNote from '@/components/ui/AnnotationNote.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import { site } from '@/config/site'
import StyleguideSection from './StyleguideSection.vue'
</script>

<template>
  <StyleguideSection id="brand" index="01" title="Brand">
    <template #intro>
      <p>
        The mark is the product in one picture: the letters D, S and A stored in an array, the
        first data structure every learner meets. Each letter sits in its own numbered cell, the
        way arrays are drawn in every lesson.
      </p>
    </template>

    <div class="split">
      <BaseCard class="brand-hero" tone="page" shadow="lg" label="Wordmark">
        <BrandWordmark size="lg" indexes />
        <p class="brand-tagline lead">{{ site.tagline }}</p>
        <AnnotationNote arrow="up" tone="accent" tilt="right">
          positions start at 0, like every array
        </AnnotationNote>
      </BaseCard>

      <div class="stack">
        <BaseCard label="Mark, three sizes">
          <div class="cluster brand-sizes">
            <BrandMark size="sm" label="DSA Playground mark, small" />
            <BrandMark size="md" label="DSA Playground mark, medium" />
            <BrandMark size="lg" label="DSA Playground mark, large" />
          </div>
        </BaseCard>
        <BaseCard tone="ink" label="On ink">
          <p>
            On a dark surface the outline is drawn in cream and the first cell swaps its two
            colours, so all three letters stay readable.
          </p>
          <BrandWordmark tone="dark" />
        </BaseCard>
      </div>
    </div>
  </StyleguideSection>
</template>

<style scoped>
.brand-hero {
  rotate: var(--tilt-left);
}

.brand-tagline {
  max-inline-size: 28ch;
  margin-block: var(--space-5) var(--space-4);
}

.brand-sizes {
  --cluster-gap: var(--space-5);

  align-items: flex-end;
}
</style>
