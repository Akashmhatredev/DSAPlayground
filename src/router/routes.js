import { site } from '@/config/site'

// The route table. Pages are imported lazily so each one becomes its own chunk.
//
// `meta.title` is the page's own title; the router adds the site name to it.
// `meta.description` is the summary search engines and link previews show.
export const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/HomePage.vue'),
    meta: { title: null, description: site.description },
  },
  {
    path: '/learn',
    name: 'learn',
    component: () => import('@/pages/CurriculumPage.vue'),
    meta: {
      title: 'Curriculum',
      description:
        'The whole DSA Playground learning path, from the first idea of what code is to interview-level problems, with an honest note of what is built so far.',
    },
  },
  {
    // A lesson has three phases. The first, "learn", has the plain address
    // /learn/<lesson>; the others add their name: /learn/<lesson>/experiment.
    // The page replaces this title and description with the lesson's own once it has loaded.
    path: '/learn/:lessonId/:phase(experiment|understand)?',
    name: 'lesson',
    component: () => import('@/pages/LessonPage.vue'),
    // Addresses are matched without regard to capitals, so the phase is put in lower case here.
    props: (route) => ({ lessonId: route.params.lessonId, phase: (route.params.phase || 'learn').toLowerCase() }),
    meta: {
      title: 'Lesson',
      description:
        'A DSA Playground lesson: the idea in plain words, an everyday picture, the code explained line by line, practice and interview questions.',
    },
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/pages/DashboardPage.vue'),
    meta: {
      title: 'Dashboard',
      description:
        'Your progress in DSA Playground: lessons finished, your streak, quiz scores and bookmarks, counted from what you have really done and kept on this device.',
    },
  },
  {
    path: '/styleguide',
    name: 'styleguide',
    component: () => import('@/pages/StyleguidePage.vue'),
    meta: {
      title: 'Styleguide',
      description:
        'The DSA Playground design system: its colours, typefaces, spacing and components, all shown live.',
    },
  },
  {
    // Must stay last: it matches every path no other route claimed.
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: {
      title: 'Page not found',
      description: 'This page does not exist on DSA Playground.',
    },
  },
]
