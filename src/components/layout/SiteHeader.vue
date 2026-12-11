<script setup>
import { RouterLink } from 'vue-router'
import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
</script>

<template>
  <header class="site-header">
    <div class="container site-header-row">
      <RouterLink class="brand" :to="{ name: 'home' }">
        <BrandWordmark size="sm" />
      </RouterLink>
      <BaseTag class="tilt-right" tone="warning">Under construction</BaseTag>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  border-block-end: var(--border-heavy);
  background: var(--surface-raised);
}

.site-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
  padding-block: var(--space-3);
}

.brand {
  display: inline-flex;
  text-decoration: none;
}

/* The wordmark is its own shape; the link highlighter would smear it. */
.brand:hover {
  background: none;
}
</style>
