import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import { createAppRouter } from '@/router'

/**
 * The text of an element as assistive technology reads it: everything except
 * parts marked aria-hidden, with runs of whitespace collapsed.
 */
export function accessibleText(element) {
  const copy = element.cloneNode(true)
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  return copy.textContent.replace(/\s+/g, ' ').trim()
}

/**
 * The in-app links inside a wrapper that do not lead to a real page.
 * In-page links (#section) and links to other sites are left out.
 */
export function brokenLinks(wrapper, router) {
  return wrapper
    .findAll('a[href]')
    .map((link) => link.attributes('href'))
    .filter((href) => href.startsWith('/'))
    .filter((href) => router.resolve(href).name === 'not-found')
}

/** A router on in-memory history, already settled on `path`. */
export async function routerAt(path = '/') {
  const router = createAppRouter(createMemoryHistory())
  router.push(path)
  await router.isReady()
  return router
}

/** Mounts the whole app the way main.js does, attached to the document. */
export async function mountApp(path = '/') {
  const router = await routerAt(path)
  const pinia = createPinia()
  const wrapper = mount(App, {
    attachTo: document.body,
    global: { plugins: [pinia, router] },
  })
  await flushPromises()
  return { wrapper, router, pinia }
}
