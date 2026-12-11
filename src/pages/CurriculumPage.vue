<script setup>
import { RouterLink } from 'vue-router'
import AnnotationNote from '@/components/ui/AnnotationNote.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { curriculumTotals, isBuilt, modulesByLevel } from '@/content/curriculum'
import { lessonLocation } from '@/router/locations'

const levels = modulesByLevel()
const totals = curriculumTotals()

// "01", "02", ... so the numbers line up down the page.
const number = (order) => String(order).padStart(2, '0')

const lessonCount = (module) =>
  module.lessons.length === 1 ? '1 lesson' : `${module.lessons.length} lessons`
</script>

<template>
  <div class="container curriculum">
    <header class="split curriculum-intro">
      <div>
        <BaseTag class="tilt-left" tone="accent">The whole path</BaseTag>
        <h1 class="display curriculum-title">Curriculum</h1>
        <p class="lead prose">
          Everything you will learn, in the order you will learn it. {{ totals.modules }} topics,
          from what code is to the problems asked in tough interviews. Each one starts from an
          everyday picture.
        </p>
      </div>

      <nav class="curriculum-levels" aria-label="Levels">
        <h2 class="label curriculum-levels-title">Jump to a level</h2>
        <ol class="level-links">
          <li v-for="level in levels" :key="level.id">
            <a :href="`#${level.id}`">
              {{ level.title }}
              <span class="mono">{{ level.modules.length }} topics</span>
            </a>
          </li>
        </ol>
      </nav>
    </header>

    <BaseCallout kind="note" title="What is built so far">
      <p v-if="totals.builtModules === 0">
        None of these topics has lessons yet. This map is the plan, shown in full so you can see
        where it is going. A topic is marked <strong>not built yet</strong> until its lessons exist,
        and it becomes a link the moment they do.
      </p>
      <p v-else>
        {{ totals.builtModules }} of {{ totals.modules }} topics have lessons so far,
        {{ totals.lessons }} lessons in all. Those topics list their lessons, and each lesson is a link. The rest are
        marked <strong>not built yet</strong>.
      </p>
    </BaseCallout>

    <section
      v-for="level in levels"
      :id="level.id"
      :key="level.id"
      class="level"
      :aria-labelledby="`${level.id}-title`"
    >
      <header class="level-head">
        <h2 :id="`${level.id}-title`" class="level-title">{{ level.title }}</h2>
        <p class="level-summary prose">{{ level.summary }}</p>
      </header>

      <ol class="modules grid-auto">
        <li
          v-for="module in level.modules"
          :id="`topic-${module.id}`"
          :key="module.id"
          class="module"
          :class="{ 'is-planned': !isBuilt(module) }"
        >
          <BaseCard class="module-card" :shadow="isBuilt(module) ? 'md' : 'none'" :label="number(module.order)">
            <h3 class="module-title">{{ module.title }}</h3>
            <p class="module-summary">{{ module.summary }}</p>
            <p class="module-analogy">
              <span class="label">Think of</span>
              {{ ' ' }}
              <span class="hand">{{ module.analogy }}</span>
            </p>
            <template v-if="isBuilt(module)">
              <BaseTag tone="success">{{ lessonCount(module) }}</BaseTag>
              <ol class="module-lessons">
                <li v-for="lesson in module.lessons" :key="lesson.id">
                  <RouterLink :to="lessonLocation(lesson.id)">{{ lesson.title }}</RouterLink>
                </li>
              </ol>
            </template>
            <BaseTag v-else tone="paper">Not built yet</BaseTag>
          </BaseCard>
        </li>
      </ol>
    </section>

    <p class="curriculum-end">
      <AnnotationNote arrow="none" tone="cobalt" tilt="right">
        that is all {{ totals.modules }}.
        {{ totals.lessons === 0 ? 'the first lessons come next.' : 'more lessons are on the way.' }}
      </AnnotationNote>
    </p>
  </div>
</template>

<style scoped>
.curriculum {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.curriculum-title {
  margin-block: var(--space-4) var(--space-5);
}

.curriculum-levels {
  padding: var(--space-5);
  border: var(--border);
  box-shadow: var(--shadow-accent);
  background: var(--surface-raised);
  rotate: var(--tilt-right);
}

.curriculum-levels-title {
  margin-block-end: var(--space-3);
  font-family: var(--font-mono);
  font-stretch: normal;
}

.level-links,
.modules {
  margin: 0;
  padding: 0;
  list-style: none;
}

.level-links li {
  margin: 0;
  border-block-end: var(--border-dashed);
}

.level-links li:last-child {
  border-block-end: 0;
}

.level-links a {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-3);
  padding-block: var(--space-2);
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  text-decoration: none;
}

.level-links .mono {
  color: var(--text-soft);
}

.level-head {
  margin-block-end: var(--space-6);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-heavy);
}

.level-title {
  margin-block-end: var(--space-2);
}

.level-summary {
  margin: 0;
}

.modules {
  --grid-min: 18rem;
  --grid-gap: var(--space-6);
}

.module {
  margin: 0;
}

.module-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
  block-size: 100%;
}

/* A topic with no lessons yet is drawn in outline: dashed, flat, on plain paper. */
.is-planned .module-card {
  border-style: dashed;
  background: var(--surface-page);
}

.module-title {
  margin: 0;
  font-size: var(--font-size-lg);
}

.module-summary {
  margin: 0;
}

.module-analogy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  /* Pushes the status tag to the bottom of the card, so tags line up along a row. */
  flex: 1;
  margin: 0;
  padding-block-start: var(--space-3);
  border-block-start: var(--border-dashed);
}

.module-analogy .hand {
  line-height: var(--leading-heading);
}

/* The lessons of a built topic, numbered in the order to read them. */
.module-lessons {
  display: grid;
  gap: var(--space-2);
  inline-size: 100%;
  margin: 0;
  padding: var(--space-3) 0 0 var(--space-5);
  border-block-start: var(--border-dashed);
}

.module-lessons li {
  margin: 0;
}

.curriculum-end {
  margin: 0;
}
</style>
