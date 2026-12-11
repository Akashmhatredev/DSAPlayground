// The route table. Pages are imported lazily so each one becomes its own chunk.
// `meta.title` is the page's own title; the router adds the site name to it.
export const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/HomePage.vue'),
    meta: { title: null },
  },
  {
    path: '/styleguide',
    name: 'styleguide',
    component: () => import('@/pages/StyleguidePage.vue'),
    meta: { title: 'Styleguide' },
  },
  {
    // Must stay last: it matches every path no other route claimed.
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: { title: 'Page not found' },
  },
]
