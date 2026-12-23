<script setup>
import { defineAsyncComponent } from 'vue'
import FigureExperiment from '@/components/figures/FigureExperiment.vue'
import FigureLearn from '@/components/figures/FigureLearn.vue'
import FigureUnderstand from '@/components/figures/FigureUnderstand.vue'
import AnnotationNote from '@/components/ui/AnnotationNote.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { site } from '@/config/site'
import { curriculumTotals, modules, modulesByLevel } from '@/content/curriculum'
import { lessonLocation } from '@/router/locations'
import { listInWords } from '@/utils/words'

// The live example runs the visualizer engine. It is fetched on its own, so the first page load stays small.
const LiveArrayDemo = defineAsyncComponent(() => import('@/components/home/LiveArrayDemo.vue'))

const totals = curriculumTotals()

// The very first lesson, if any lesson exists, for the "start here" button.
const firstLesson = modules.flatMap((module) => module.lessons)[0] ?? null

// The three moves every lesson makes, in order.
const phases = [
  {
    id: 'learn',
    number: '01',
    title: 'Learn',
    figure: FigureLearn,
    text: 'First the idea, in plain words, starting from something you already know: a row of lockers, a pile of plates, a treasure hunt. Then a picture. Only then the code.',
    ready: true,
  },
  {
    id: 'experiment',
    number: '02',
    title: 'Experiment',
    figure: FigureExperiment,
    text: 'Then you run it. Press play, or go one step at a time, forwards or backwards. Change the numbers and the animation changes with them, because it is the real method running and not a recording.',
    ready: true,
  },
  {
    id: 'understand',
    number: '03',
    title: 'Understand',
    figure: FigureUnderstand,
    text: 'Then you check yourself. Short questions, each with an explanation whether you were right or wrong, and problems to solve on your own.',
    ready: true,
  },
]

// For each level, three topics shown as "everyday picture, then its name".
const samples = {
  beginner: ['arrays', 'stacks-and-queues', 'recursion'],
  intermediate: ['graphs', 'heaps', 'backtracking'],
  advanced: ['dynamic-programming', 'shortest-paths', 'topological-sort'],
}

const levelTones = { beginner: 'raised', intermediate: 'highlight', advanced: 'ink' }

const levels = modulesByLevel().map((level) => ({
  ...level,
  tone: levelTones[level.id],
  samples: samples[level.id].map((id) => modules.find((module) => module.id === id)),
}))

const differences = [
  {
    title: 'The animations are real.',
    text: 'Each animation is made by running the actual method on your numbers and recording every step it takes. Nothing is drawn by hand to look right.',
    ready: true,
  },
  {
    title: 'No word goes unexplained.',
    text: 'Everything is written for someone who has never programmed. A new word is explained the first time it appears, and every idea begins with an everyday comparison.',
    ready: true,
  },
  {
    title: 'It gets you ready for the interview.',
    text: 'Many software jobs test these topics in an interview, where you solve a problem while someone watches. Every topic comes with real interview questions, what the interviewer is looking for, hints and worked answers, plus timed practice interviews.',
    ready: true,
  },
]

/** True once every topic in the curriculum has its lessons. */
const complete = totals.lessons > 0 && totals.builtModules === totals.modules
const readyTag = complete ? 'Ready in every lesson' : 'Ready in the first lessons'

// What can be used today, and what cannot. The lesson counts and the topics come from the curriculum.
const builtTopics = modules.filter((module) => module.lessons.length > 0).map((module) => module.title.toLowerCase())
const built = [
  'This page',
  'The curriculum map',
  ...(builtTopics.length > 0
    ? [`${complete ? 'All' : 'The first'} ${totals.lessons} lessons, each with something to run and a quiz: ${listInWords(builtTopics)}`]
    : []),
  'The playground, where you write JavaScript, run it and check it against tests',
  'Interview practice: every question with hints and a model answer, and timed mock interviews',
  'Revision on a spaced schedule, and the topics your own results say need practice',
  'The dashboard, which keeps track of what you finish, and can move it to another device',
  'Search, and a glossary of every word the lessons teach',
  'The design system',
]
const notBuilt = complete ? [] : [totals.lessons === 0 ? 'Lessons' : `Lessons for the other ${totals.modules - totals.builtModules} topics`]
</script>

<template>
  <div class="home">
    <!-- ------------------------------------------------------------ Hero -->
    <section class="container hero" aria-labelledby="hero-title">
      <div class="hero-text">
        <BaseTag class="tilt-left" tone="accent">For complete beginners</BaseTag>
        <h1 id="hero-title" class="display hero-title">Learn algorithms by watching them run.</h1>
        <p class="lead hero-lead">
          {{ site.name }} teaches data structures and algorithms from the very first idea. Every
          lesson explains in plain words, shows a picture you can run one step at a time, and then
          lets you try it yourself.
        </p>

        <!-- The two words in the name, explained before anything else uses them. -->
        <dl class="words">
          <div class="word">
            <dt>data structure <span class="word-kind mono">noun</span></dt>
            <dd>A way of organising information so it is easy to use. A row of numbered lockers is one.</dd>
          </div>
          <div class="word">
            <dt>algorithm <span class="word-kind mono">noun</span></dt>
            <dd>A list of exact steps for solving a problem. A recipe is one.</dd>
          </div>
        </dl>

        <div class="cluster hero-actions">
          <BaseButton v-if="firstLesson" variant="primary" :to="lessonLocation(firstLesson.id)">
            Start the first lesson
            <BaseIcon name="arrow-right" size="sm" />
          </BaseButton>
          <BaseButton :variant="firstLesson ? 'secondary' : 'primary'" :to="{ name: 'learn' }">
            See the curriculum
            <BaseIcon v-if="!firstLesson" name="arrow-right" size="sm" />
          </BaseButton>
          <BaseButton variant="ghost" href="#how">How it teaches</BaseButton>
        </div>
      </div>

      <div class="hero-art">
        <BaseCard class="hero-figure" tone="page" shadow="accent" label="Fig. 01 · a live array">
          <LiveArrayDemo />
        </BaseCard>
        <p class="hero-building">
          <BaseTag :tone="complete ? 'success' : 'warning'">{{ complete ? 'Complete' : 'Being built' }}</BaseTag>
          {{ ' ' }}
          <span v-if="totals.lessons === 0">This page and the curriculum map are ready. The lessons are not, yet.</span>
          <span v-else-if="complete">
            All {{ totals.lessons }} lessons in {{ totals.modules }} topics are ready: read them, run their animations, take their quizzes,
            solve their exercises, and practise for interviews.
          </span>
          <span v-else>
            The first {{ totals.lessons }} lessons are ready: read them, run their animations, take their quizzes and solve their exercises.
            The other {{ totals.modules - totals.builtModules }} topics are not, yet.
          </span>
        </p>
      </div>
    </section>

    <!-- ----------------------------------------------------- How you learn -->
    <section id="how" class="band" aria-labelledby="how-title">
      <div class="container">
        <header class="section-head">
          <span class="section-number label">A</span>
          <h2 id="how-title">Three moves, every lesson.</h2>
          <p class="prose">Every topic is taught the same way, so you always know what comes next.</p>
        </header>

        <ol class="phases">
          <li v-for="phase in phases" :key="phase.id" class="phase">
            <BaseCard class="phase-card" :label="phase.number">
              <component :is="phase.figure" class="phase-figure" />
              <h3 class="phase-title">{{ phase.title }}</h3>
              <p>{{ phase.text }}</p>
              <BaseTag v-if="phase.ready && totals.lessons > 0" tone="success">{{ readyTag }}</BaseTag>
              <BaseTag v-else tone="warning">Being built</BaseTag>
            </BaseCard>
          </li>
        </ol>
      </div>
    </section>

    <!-- ------------------------------------------------ What you will learn -->
    <section id="path" class="container section" aria-labelledby="path-title">
      <header class="section-head">
        <span class="section-number label">B</span>
        <h2 id="path-title">From zero to interview-ready.</h2>
        <p class="prose">
          {{ totals.modules }} topics in three levels. Each one starts from an everyday picture and
          only then gives the thing its proper name.
        </p>
      </header>

      <ol class="levels">
        <li v-for="level in levels" :key="level.id" class="level">
          <BaseCard class="level-card" :tone="level.tone" :label="`${level.modules.length} topics`">
            <h3 class="level-title">{{ level.title }}</h3>
            <p>{{ level.summary }}</p>
            <ul class="pictures">
              <li v-for="module in level.samples" :key="module.id" class="picture">
                <span class="picture-analogy hand">{{ module.analogy }}</span>
                {{ ' ' }}
                <span class="picture-name label">{{ module.title }}</span>
              </li>
            </ul>
          </BaseCard>
        </li>
      </ol>

      <div class="cluster path-actions">
        <BaseButton :to="{ name: 'learn' }">
          See all {{ totals.modules }} topics
          <BaseIcon name="arrow-right" size="sm" />
        </BaseButton>
        <AnnotationNote arrow="left" tone="cobalt" tilt="right">
          {{ totals.lessons === 0 ? 'no lessons built yet' : `${totals.lessons} lessons built so far` }}
        </AnnotationNote>
      </div>
    </section>

    <!-- -------------------------------------------- What makes it different -->
    <section id="different" class="container section" aria-labelledby="different-title">
      <header class="section-head">
        <span class="section-number label">C</span>
        <h2 id="different-title">Why this one?</h2>
      </header>

      <ol class="differences">
        <li
          v-for="(difference, index) in differences"
          :key="difference.title"
          class="difference"
          :class="{ 'shift-right': index === 1 }"
        >
          <span class="difference-number display" aria-hidden="true">{{ index + 1 }}</span>
          <div class="difference-body">
            <h3 class="difference-title">{{ difference.title }}</h3>
            <p class="prose">{{ difference.text }}</p>
            <BaseTag v-if="difference.ready && totals.lessons > 0" tone="success">{{ readyTag }}</BaseTag>
            <BaseTag v-else tone="warning">Being built</BaseTag>
          </div>
        </li>
      </ol>
    </section>

    <!-- ------------------------------------------------ Where the build is -->
    <section id="status" class="container section" aria-labelledby="status-title">
      <BaseCard class="status" tone="ink" shadow="accent" label="Honest status">
        <h2 id="status-title" class="status-title">{{ complete ? 'What is here.' : 'Where the build is.' }}</h2>
        <p v-if="complete" class="prose">
          {{ site.name }} was built in the open, one reviewed step at a time. Everything above is in it, and this is all of it.
        </p>
        <p v-else class="prose">
          {{ site.name }} is being built in the open, one reviewed step at a time. Everything above
          describes the finished product. This is what you can use today.
        </p>
        <div class="status-lists">
          <div>
            <h3 class="label">Ready</h3>
            <ul class="status-list">
              <li v-for="item in built" :key="item">
                <BaseIcon name="check" size="sm" />
                {{ item }}
              </li>
            </ul>
          </div>
          <div v-if="notBuilt.length > 0">
            <h3 class="label">Not built yet</h3>
            <ul class="status-list">
              <li v-for="item in notBuilt" :key="item">
                <BaseIcon name="clock" size="sm" />
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
        <div class="cluster">
          <BaseButton variant="primary" :to="{ name: 'learn' }">Open the curriculum map</BaseButton>
          <BaseButton :to="{ name: 'styleguide' }">See the design system</BaseButton>
        </div>
      </BaseCard>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-9);
}

/* ------------------------------------------------------------------ Hero */

.hero {
  display: grid;
  grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
  gap: var(--space-7);
  align-items: start;
}

.hero-title {
  margin-block: var(--space-4) var(--space-5);
  font-size: var(--font-size-3xl);
}

.hero-lead {
  max-inline-size: 36ch;
  margin-block-end: var(--space-6);
}

.words {
  display: grid;
  gap: var(--space-4);
  max-inline-size: 34rem;
  margin: 0 0 var(--space-6);
  padding-inline-start: var(--space-4);
  border-inline-start: var(--border-heavy);
}

.word dt {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-black);
}

.word dd {
  margin: 0;
}

.word-kind {
  margin-inline-start: var(--space-2);
  color: var(--text-soft);
  font-style: italic;
}

/* The figure sits lower than the headline and leans, like a print pinned on. */
.hero-art {
  margin-block-start: var(--space-8);
}

.hero-figure {
  rotate: var(--tilt-right);
}

.hero-building {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: var(--space-6) 0 0;
  font-size: var(--font-size-sm);
}

/* --------------------------------------------------------- Shared headers */

.section-head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: var(--space-2) var(--space-4);
  margin-block-end: var(--space-7);
}

.section-head h2 {
  margin: 0;
}

.section-head .prose {
  grid-column: 2;
  margin: 0;
}

.section-number {
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  rotate: var(--tilt-strong);
}

/* ---------------------------------------------------------- How you learn */

/* A full-width band of sunk paper, ruled off above and below. */
.band {
  padding-block: var(--space-8);
  border-block: var(--border-heavy);
  background: var(--surface-sunk);
}

.phases,
.levels,
.differences,
.pictures,
.status-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.phases {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-6);
  align-items: start;
}

.phase {
  margin: 0;
}

/* Each card steps down from the one before it, like a staircase. */
.phase:nth-child(2) {
  margin-block-start: var(--space-6);
}

.phase:nth-child(3) {
  margin-block-start: var(--space-8);
}

.phase:nth-child(odd) .phase-card {
  rotate: var(--tilt-left);
}

.phase-figure {
  margin-block-end: var(--space-4);
  border: var(--border-light);
  background: var(--surface-page);
}

.phase-title {
  font-size: var(--font-size-xl);
}

/* ---------------------------------------------------- What you will learn */

.levels {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-6);
  align-items: start;
}

.level {
  margin: 0;
}

.level:nth-child(2) {
  margin-block-start: var(--space-7);
}

.level-title {
  font-size: var(--font-size-xl);
}

.pictures {
  display: grid;
  gap: var(--space-4);
  margin-block-start: var(--space-5);
}

.picture {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  margin: 0;
  padding-block-start: var(--space-3);
  border-block-start: var(--border-thin) dashed currentColor;
}

.picture-analogy {
  line-height: var(--leading-heading);
}

.path-actions {
  --cluster-gap: var(--space-5);

  margin-block-start: var(--space-7);
}

/* ------------------------------------------------- What makes it different */

.differences {
  display: grid;
  gap: var(--space-7);
}

.difference {
  display: grid;
  grid-template-columns: minmax(0, 7rem) minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
  margin: 0;
}

.difference-number {
  color: var(--text-accent);
  font-size: var(--font-size-4xl);
  text-align: end;
}

.difference-title {
  font-size: var(--font-size-xl);
}

/* ------------------------------------------------------ Where the build is */

.status {
  rotate: var(--tilt-left);
}

.status-title {
  font-size: var(--font-size-2xl);
}

.status-lists {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: var(--space-5);
  margin-block: var(--space-5);
}

.status-lists h3 {
  margin-block-end: var(--space-3);
  font-family: var(--font-mono);
}

.status-list li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0 0 var(--space-2);
}

/* ------------------------------------------------------------ Small screens */

@media (max-width: 60rem) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .hero-art {
    margin-block-start: 0;
  }

  .phases,
  .levels {
    grid-template-columns: minmax(0, 1fr);
  }

  .phase:nth-child(n),
  .level:nth-child(n) {
    margin-block-start: 0;
  }
}

@media (max-width: 40rem) {
  .home {
    gap: var(--space-8);
  }

  .difference {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
  }

  .difference-number {
    font-size: var(--font-size-3xl);
    text-align: start;
  }

  .status-lists {
    grid-template-columns: minmax(0, 1fr);
  }

  /* A tall card turned on a narrow screen pokes its corners past the edge. */
  .status {
    rotate: none;
  }
}
</style>
