<script setup>
import { site } from '@/config/site'
</script>

<template>
  <section class="page">
    <p class="eyebrow">Step 1 of 25 · project foundation</p>
    <h1>{{ site.name }}</h1>
    <p class="lead">{{ site.tagline }}</p>

    <p>
      A data structure is a way of organising information so it is easy to use. An algorithm is a
      list of exact steps for solving a problem. DSA Playground will teach both from the very
      beginning: plain-language explanations, everyday comparisons, animations that run the real
      algorithm one step at a time, a place to write and run code, and interview practice.
    </p>

    <h2>What exists today</h2>
    <p>
      Only the foundation: this page, page routing and the test setup. There are no lessons,
      visualizers or exercises yet. They arrive in later steps, each one reviewed before the next
      begins.
    </p>
  </section>
</template>

<style scoped>
.lead {
  max-width: 36ch;
  font-size: 1.375rem;
  font-weight: 600;
  line-height: 1.35;
}
</style>
