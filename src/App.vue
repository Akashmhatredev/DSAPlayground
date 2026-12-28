<script setup>
import { defineAsyncComponent, nextTick, onBeforeUnmount, ref } from 'vue'
import { RouterView, START_LOCATION, useRouter } from 'vue-router'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import SiteHeader from '@/components/layout/SiteHeader.vue'

// The reading-aloud player is fetched on its own, after the page, so it adds nothing to the first load.
const ReadAloudBar = defineAsyncComponent(() => import('@/components/readAloud/ReadAloudBar.vue'))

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
  <a class="skip-link label" href="#main">Skip to main content</a>

  <div class="site">
    <SiteHeader />

    <main id="main" ref="main" class="site-main" tabindex="-1">
      <RouterView />
    </main>

    <SiteFooter />
    <ReadAloudBar />
  </div>
</template>

<style scoped>
.skip-link {
  position: absolute;
  inset-block-start: var(--space-2);
  inset-inline-start: var(--space-2);
  z-index: var(--z-skip);
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  box-shadow: var(--shadow-md);
  background: var(--highlight);
  color: var(--text);
  text-decoration: none;
  translate: 0 -300%;
}

.skip-link:focus {
  translate: none;
}

/* Header on top, footer at the bottom, the page filling whatever is between. */
.site {
  display: flex;
  flex-direction: column;
  min-block-size: 100vh;
}

.site-main {
  flex: 1;
  padding-block: var(--space-7) var(--space-9);
}

/* <main> takes focus only from code or the skip link, never from Tab. */
.site-main:focus {
  outline: none;
}
</style>
