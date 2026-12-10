<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'
import { RouterLink, RouterView, START_LOCATION, useRouter } from 'vue-router'
import { site } from '@/config/site'

const router = useRouter()
const main = ref(null)

// A page change in a single-page app does not reload the document, so keyboard
// and screen-reader users would stay wherever they were on the old page. Moving
// focus to <main> puts them at the start of the new one. The first page load is
// left alone so the skip link stays the first stop.
const stopFocusHook = router.afterEach((to, from, failure) => {
  if (failure || from === START_LOCATION || to.path === from.path) return
  nextTick(() => main.value?.focus({ preventScroll: true }))
})

onBeforeUnmount(stopFocusHook)
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="site-header">
    <RouterLink class="brand" :to="{ name: 'home' }">{{ site.name }}</RouterLink>
    <span class="build-note">Under construction</span>
  </header>

  <main id="main" ref="main" class="site-main" tabindex="-1">
    <RouterView />
  </main>
</template>

<style scoped>
.skip-link {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 10;
  padding: 0.6rem 0.9rem;
  border: var(--border);
  background: var(--paper);
  color: var(--ink);
  font-weight: 700;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: translateY(0);
}

.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  padding: 1rem var(--gutter);
  border-bottom: var(--border);
}

.brand {
  color: var(--ink);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  text-decoration: none;
}

.brand:hover {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-decoration-color: var(--accent);
}

.build-note {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.site-main {
  padding: 2.5rem var(--gutter) 4rem;
}

/* <main> takes focus only from code or the skip link, never from Tab. */
.site-main:focus {
  outline: none;
}
</style>
