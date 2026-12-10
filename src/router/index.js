import { createRouter, createWebHistory } from 'vue-router'
import { site } from '@/config/site'
import { routes } from './routes'

/** The browser tab title for a page: "Page · Site", or just the site name. */
export function pageTitle(title) {
  return title ? `${title} · ${site.name}` : site.name
}

/**
 * Where the page scrolls after a navigation:
 * back/forward restores the old position, a hash scrolls to its element,
 * and everything else starts at the top.
 */
export function scrollBehavior(to, from, savedPosition) {
  if (savedPosition) return savedPosition
  if (to.hash) return { el: to.hash }
  return { top: 0 }
}

/**
 * Builds the app's router. The history is a parameter so the app can use the
 * browser's address bar while tests use an in-memory history.
 */
export function createAppRouter(history = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({ history, routes, scrollBehavior })

  router.afterEach((to, from, failure) => {
    if (failure) return
    document.title = pageTitle(to.meta.title)
  })

  return router
}
