<script setup>
import { RouterLink } from 'vue-router'
import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { site } from '@/config/site'
import { footerNavigation } from '@/router/navigation'
</script>

<template>
  <footer class="site-footer">
    <div class="container site-footer-grid">
      <div class="site-footer-about">
        <BrandWordmark size="sm" tone="dark" />
        <p class="site-footer-tagline">{{ site.tagline }}</p>
      </div>

      <nav aria-label="Footer">
        <ul class="site-footer-links">
          <li v-for="item in footerNavigation" :key="item.route">
            <RouterLink class="label" :to="{ name: item.route }">{{ item.label }}</RouterLink>
          </li>
          <li>
            <a class="label site-footer-external" :href="site.repository" rel="noopener">
              Source code on GitHub
              <BaseIcon name="arrow-up-right" size="sm" />
            </a>
          </li>
        </ul>
      </nav>

      <p class="site-footer-note mono">Being built in the open, one reviewed step at a time.</p>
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

.site-footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 3fr);
  gap: var(--space-5) var(--space-7);
  padding-block: var(--space-6);
}

.site-footer-tagline {
  max-inline-size: 30ch;
  margin: var(--space-4) 0 0;
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  line-height: var(--leading-heading);
}

.site-footer-links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-footer-links li {
  margin: 0;
}

.site-footer-external {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.site-footer-note {
  grid-column: 1 / -1;
  margin: 0;
  padding-block-start: var(--space-4);
  border-block-start: var(--border-thin) dashed var(--text-inverse);
}

@media (max-width: 40rem) {
  .site-footer-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
