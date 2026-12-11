# DSA Playground

An interactive platform for learning data structures and algorithms from zero: plain-language explanations, everyday comparisons, animations that run the real algorithm one step at a time, a coding playground and interview practice.

**Status:** under construction. The project is built in 25 reviewed steps. So far there is the project foundation (step 1), the design system (step 2), and the landing page, navigation and curriculum map (step 3). There are no lessons, visualizers or exercises yet. [IMPLEMENT.md](IMPLEMENT.md) tracks every step and its current state.

## Requirements

- Node.js 24 (`.nvmrc` pins it; run `nvm use`)
- npm

## Getting started

```bash
npm install
npm run dev
```

The dev server runs at <http://localhost:5190>. The curriculum map is at `/learn` and the design system is documented live at `/styleguide`.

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

Vue 3 (`<script setup>`, JavaScript only), Vite, Vue Router, Pinia, plain CSS with CSS variables, Vitest and Vue Test Utils. There is no TypeScript and no UI framework. Fonts are bundled from `@fontsource` packages and served from the app itself.

## Project layout

```
index.html             page shell
public/                files served as they are (favicon)
src/
  main.js              creates the app with Pinia and the router
  App.vue              app shell: skip link, header, main landmark, footer
  config/              site-wide constants (name, tagline, repository)
  content/
    curriculum.js      every topic taught, in order: pure data, no imports
  router/
    routes.js          route table, with a title and description per page
    navigation.js      the one list the header, menu and footer are built from
    index.js           router factory
  pages/               one component per route
    styleguide/        the sections of the styleguide page
  components/
    ui/                reusable building blocks (button, card, code block, ...)
    brand/             logo mark and wordmark
    layout/            site header (with the small-screen menu) and footer
    figures/           illustrations, each an SVG with a full text description
  styles/
    tokens.css         every colour, size, spacing, border and shadow
    base.css           how plain HTML looks
    layout.css         layout helper classes
    figures.css        the shared pen and colours of the illustrations
    contrast-pairs.js  the colour combinations that are allowed
    index.js           loads fonts and stylesheets in order
  utils/               pure helpers (token parser, contrast maths, code tokenizer)
tests/unit/            Vitest suites
IMPLEMENT.md           roadmap, issue descriptions and status for all 25 steps
```

Folders for stores, lessons, visualizers and the playground are added by the steps that first need them. The planned layout is in section 4 of [IMPLEMENT.md](IMPLEMENT.md).

## Design system

The look is an original take on the raw, anti-polish aesthetic: cream paper with a light grain, near-black ink, electric orange and cobalt blue, thick borders, hard offset shadows, monospaced labels, slight tilts and stepped motion. `/styleguide` shows all of it live.

- **Tokens.** `src/styles/tokens.css` defines every colour, font size, spacing value, border and shadow as a CSS variable. Components read them through `var()` and never hard-code these values. `tests/unit/no-raw-values.test.js` scans every `.vue` file and fails if one does.
- **Colour roles.** Components ask for a role (`--surface-raised`, `--text-link`, `--accent`), not a raw colour. Roles point at the palette.
- **Contrast.** `src/styles/contrast-pairs.js` lists every foreground and background combination the design allows. `tests/unit/tokens.test.js` measures each one against the WCAG 2.1 AA thresholds (4.5 to 1 for text, 3 to 1 for borders and focus rings). To use a new combination, add it to the list first.
- **Typefaces.** Bricolage Grotesque for headlines, Atkinson Hyperlegible Next for text, Atkinson Hyperlegible Mono for code and labels, Shantell Sans for handwritten annotations.
- **Components.** `src/components/ui/` holds `BaseButton`, `BaseCard`, `BaseTag`, `BaseCallout`, `CodeBlock`, `BaseTabs`, `ProgressBar`, `BaseDialog`, `BaseField`, `BaseIcon` and `AnnotationNote`. Each has a live example and usage note on the styleguide page.
- **Layout helpers.** `src/styles/layout.css` provides `container`, `stack`, `cluster`, `grid-auto` and `split`, plus `tilt-left`, `tilt-right`, `shift-right` and `overlap-up` for breaking the grid on purpose.
- **Motion.** Durations and easings are tokens. When a learner's device asks for reduced motion, nothing animates.

## Curriculum and navigation

- **The curriculum is data.** `src/content/curriculum.js` lists all 32 topics in teaching order, each with a level, a one-sentence summary a beginner can read, and the everyday picture its lessons start from. It imports nothing. The landing page and the curriculum map both read it, and every count on screen ("32 topics", "no lessons built yet") is computed from it.
- **Nothing links to what does not exist.** A topic is "built" once its `lessons` array has entries. Until then the map draws it in outline, marks it "Not built yet", and does not make it a link.
- **One navigation list.** `src/router/navigation.js` feeds the header, the small-screen menu and the footer. An entry is added only when its route exists, and a test resolves every entry against the route table.
- **Illustrations describe themselves.** Each figure in `src/components/figures/` is one image to a screen reader, with a description that covers everything written in the picture. A test checks that no drawn word or number is missing from the description.

## Architecture in brief

- **Routing.** `src/router/routes.js` is the route table; pages are loaded on demand. `createAppRouter()` in `src/router/index.js` takes the history as a parameter, so the app runs on the browser's address bar and the tests run on an in-memory history. The router sets the tab title and the page description after each navigation.
- **App shell.** `src/App.vue` provides the skip link, the header, the `<main>` landmark and the footer. After an in-app navigation it moves keyboard focus to `<main>`, so keyboard and screen-reader users start at the top of the new page.
- **State.** Pinia is installed. Stores arrive with the features that need them.
- **Imports.** `@` is an alias for `src`.

The rules that later steps follow (curriculum content as pure data, visualizers as players of recorded algorithm steps, sandboxed code execution, progress built only from real activity) are set out in [IMPLEMENT.md](IMPLEMENT.md).

## Workflow

One GitHub issue, one feature branch, one implementation, one review. Every branch is reviewed and merged by hand by the repository owner; nothing is merged automatically and nothing is pushed to `main` directly. The full process, including what happens on the `next` command, is in section 3 of [IMPLEMENT.md](IMPLEMENT.md).

## Deployment

The app is a static single-page application. `vercel.json` rewrites every path to `index.html` so deep links work with history-mode routing.
