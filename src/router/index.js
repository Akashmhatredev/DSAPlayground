import { START_LOCATION, createRouter, createWebHistory } from 'vue-router'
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

/** Writes `text` into the <meta> with this attribute and value, adding the tag if it is missing. */
function setMeta(attribute, value, text) {
  let tag = document.querySelector(`meta[${attribute}="${value}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, value)
    document.head.append(tag)
  }
  tag.setAttribute('content', text)
}

/**
 * Sets the browser tab title and the page description. The router does this
 * from the route table after each navigation. A page whose title is only known
 * once its content has loaded, such as a lesson, calls it again itself.
 */
export function setPageMeta(title, description = site.description) {
  document.title = pageTitle(title)
  setMeta('name', 'description', description)
  // Previews made by readers that run the page see the page's own title too.
  setMeta('property', 'og:title', pageTitle(title))
  setMeta('property', 'og:description', description)
}

/**
 * Builds the app's router. The history is a parameter so the app can use the
 * browser's address bar while tests use an in-memory history.
 */
export function createAppRouter(history = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({ history, routes, scrollBehavior })

  router.afterEach((to, from, failure) => {
    if (failure) return
    // Following a link to another part of the same page is not a new page.
    // The title stays, including one the page set for itself.
    if (from !== START_LOCATION && to.path === from.path) return
    setPageMeta(to.meta.title, to.meta.description)
  })

  return router
}
