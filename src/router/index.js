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

/** Writes the page summary into <meta name="description">, adding the tag if it is missing. */
function setDescription(text) {
  let tag = document.querySelector('meta[name="description"]')
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('name', 'description')
    document.head.append(tag)
  }
  tag.setAttribute('content', text)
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
    setDescription(to.meta.description ?? site.description)
  })

  return router
}
