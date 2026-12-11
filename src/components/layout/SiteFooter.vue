<script setup>
import { RouterLink } from 'vue-router'
import { site } from '@/config/site'
</script>

<template>
  <footer class="site-footer">
    <div class="container site-footer-row">
      <p class="site-footer-line">{{ site.tagline }}</p>
      <nav aria-label="Footer">
        <RouterLink class="label" :to="{ name: 'styleguide' }">Styleguide</RouterLink>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  --text-link: var(--text-link-on-dark);
  --focus: var(--focus-on-dark);

  border-block-start: var(--border-heavy);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.site-footer-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  padding-block: var(--space-5);
}

.site-footer-line {
  margin: 0;
  font-family: var(--font-display);
  font-weight: var(--weight-bold);
}
</style>
