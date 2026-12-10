import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import { createAppRouter } from '@/router'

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
