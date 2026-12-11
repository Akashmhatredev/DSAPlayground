<script setup>
import AnnotationNote from '@/components/ui/AnnotationNote.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { site } from '@/config/site'
</script>

<template>
  <div class="container home">
    <h1 class="display home-title">{{ site.name }}</h1>
    <p class="lead home-lead">{{ site.tagline }}</p>

    <div class="split home-body">
      <div class="prose">
        <p>
          A data structure is a way of organising information so it is easy to use. An algorithm is
          a list of exact steps for solving a problem. DSA Playground will teach both from the very
          beginning: plain-language explanations, everyday comparisons, animations that run the
          real algorithm one step at a time, a place to write and run code, and interview practice.
        </p>
      </div>

      <BaseCard class="home-status" as="section" label="What exists today" shadow="accent">
        <p>
          The foundation and the design system: the colours, type and building blocks every later
          page is made from. There are no lessons, visualizers or exercises yet. They arrive in
          later steps, each one reviewed before the next begins.
        </p>
        <BaseButton variant="primary" :to="{ name: 'styleguide' }">
          See the design system
          <BaseIcon name="arrow-right" size="sm" />
        </BaseButton>
        <AnnotationNote class="home-note" arrow="left" tone="cobalt" tilt="right">
          the only other page so far
        </AnnotationNote>
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.home-title {
  margin-block-end: var(--space-5);
}

.home-lead {
  max-inline-size: 30ch;
  margin-block-end: var(--space-7);
}

.home-status {
  rotate: var(--tilt-right);
}

.home-status .button {
  margin-block-start: var(--space-2);
}

.home-note {
  display: flex;
  margin-block-start: var(--space-4);
}
</style>
