# DSA Playground

An interactive platform for learning data structures and algorithms from zero: plain-language explanations, everyday comparisons, animations that run the real algorithm one step at a time, a coding playground and interview practice.

**Status:** under construction. The project is built in 25 reviewed steps. Only step 1, the project foundation, exists so far: there are no lessons, visualizers or exercises yet. [IMPLEMENT.md](IMPLEMENT.md) tracks every step and its current state.

## Requirements

- Node.js 24 (`.nvmrc` pins it; run `nvm use`)
- npm

## Getting started

```bash
npm install
npm run dev
```

The dev server runs at <http://localhost:5190>.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server on port 5190. |
| `npm run build` | Builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production build on port 5191. |
| `npm test` | Runs the unit tests once. |
| `npm run test:watch` | Runs the unit tests in watch mode. |

Both ports are fixed. If one is taken, the command fails instead of picking another port.

## Stack

Vue 3 (`<script setup>`, JavaScript only), Vite, Vue Router, Pinia, plain CSS with CSS variables, Vitest and Vue Test Utils. There is no TypeScript and no UI framework.

## Project layout

```
index.html           page shell
public/              files served as they are (favicon)
src/
  main.js            creates the app with Pinia and the router
  App.vue            app shell: skip link, header, main landmark
  config/            site-wide constants (name, tagline)
  router/            route table and router factory
  pages/             one component per route
  styles/            base stylesheet
tests/unit/          Vitest suites
IMPLEMENT.md         roadmap, issue descriptions and status for all 25 steps
```

Folders for stores, reusable components, curriculum content, visualizers and the playground are added by the steps that first need them. The planned layout is in section 4 of [IMPLEMENT.md](IMPLEMENT.md).

## Architecture in brief

- **Routing.** `src/router/routes.js` is the route table; pages are loaded on demand. `createAppRouter()` in `src/router/index.js` takes the history as a parameter, so the app runs on the browser's address bar and the tests run on an in-memory history. The router sets the tab title after each navigation.
- **App shell.** `src/App.vue` provides the skip link, the header and the `<main>` landmark. After an in-app navigation it moves keyboard focus to `<main>`, so keyboard and screen-reader users start at the top of the new page.
- **State.** Pinia is installed. Stores arrive with the features that need them.
- **Styling.** Colours, fonts and borders are CSS variables in `src/styles/base.css`. They are provisional until the design system step replaces them.
- **Imports.** `@` is an alias for `src`.

The rules that later steps follow (curriculum content as pure data, visualizers as players of recorded algorithm steps, sandboxed code execution, progress built only from real activity) are set out in [IMPLEMENT.md](IMPLEMENT.md).

## Workflow

One GitHub issue, one feature branch, one implementation, one review. Every branch is reviewed and merged by hand by the repository owner; nothing is merged automatically and nothing is pushed to `main` directly. The full process, including what happens on the `next` command, is in section 3 of [IMPLEMENT.md](IMPLEMENT.md).

## Deployment

The app is a static single-page application. `vercel.json` rewrites every path to `index.html` so deep links work with history-mode routing.
