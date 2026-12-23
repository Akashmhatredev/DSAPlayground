<script setup>
import { computed, onMounted, ref, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import RichText from '@/components/lesson/RichText.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { findLesson } from '@/content/lessons'
import { lessonLocation } from '@/router/locations'
import { normalise } from '@/search/search'
import { plainText } from '@/utils/richText'
import { count } from '@/utils/words'

// Every word the course teaches, from the lessons' own lists of terms, A to Z,
// each with its meaning and the lesson that teaches it.
const entries = shallowRef([])
const failed = ref(false)
const filter = ref('')

onMounted(async () => {
  try {
    const { default: glossary } = await import('virtual:glossary')
    entries.value = glossary
      .filter((entry) => findLesson(entry.lessonId))
      .map((entry) => ({ ...entry, lesson: findLesson(entry.lessonId), sortKey: normalise(entry.term) }))
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey, 'en'))
  } catch {
    failed.value = true
  }
})

const letterOf = (entry) => {
  const first = entry.sortKey.charAt(0).toUpperCase()
  return /[A-Z]/.test(first) ? first : '#'
}

const shown = computed(() => {
  const wanted = normalise(filter.value)
  if (!wanted) return entries.value
  return entries.value.filter((entry) => entry.sortKey.includes(wanted) || normalise(plainText(entry.meaning)).includes(wanted))
})

const sections = computed(() => {
  const groups = new Map()
  for (const entry of shown.value) {
    const letter = letterOf(entry)
    if (!groups.has(letter)) groups.set(letter, [])
    groups.get(letter).push(entry)
  }
  return [...groups].map(([letter, list]) => ({ letter, id: letter === '#' ? 'numbers' : letter.toLowerCase(), entries: list }))
})
</script>

<template>
  <div class="container glossary">
    <header class="glossary-head">
      <BaseTag class="tilt-left" tone="accent">Every word, in plain language</BaseTag>
      <h1 class="display glossary-title">Glossary</h1>
      <p class="lead prose">
        Each word the lessons teach, with the meaning the lesson gives it and a link to the lesson. Words are taught in
        order, so a lesson never uses a word before the lesson that explains it.
      </p>
      <BaseField v-model="filter" class="glossary-filter" type="search" label="Find a word" hint="Matches the words and their meanings." />
      <p class="glossary-count" role="status">
        {{ failed ? '' : entries.length === 0 ? 'Getting the words…' : filter.trim() ? `${count(shown.length, 'word')} of ${entries.length} match.` : `${entries.length} words.` }}
      </p>
    </header>

    <p v-if="failed" role="alert">The glossary could not be loaded. Check your connection and reload the page.</p>

    <nav v-if="sections.length > 1" class="letters" aria-label="Letters">
      <a v-for="section in sections" :key="section.id" class="letter label" :href="`#${section.id}`">{{ section.letter }}</a>
    </nav>

    <section v-for="section in sections" :id="section.id" :key="section.id" class="glossary-section" :aria-labelledby="`${section.id}-title`">
      <h2 :id="`${section.id}-title`" class="glossary-letter display">{{ section.letter }}</h2>
      <dl class="terms">
        <div v-for="entry in section.entries" :key="`${entry.term}-${entry.lessonId}`" class="term">
          <dt class="term-name">{{ entry.term }}</dt>
          <dd class="term-meaning"><RichText :text="entry.meaning" /></dd>
          <dd class="term-lesson">
            Taught in <RouterLink :to="lessonLocation(entry.lesson.id)">{{ entry.lesson.title }}</RouterLink>
          </dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.glossary {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.glossary-head {
  display: grid;
  gap: var(--space-4);
}

.glossary-title {
  margin-block: var(--space-4) 0;
}

.glossary-head .prose,
.glossary-count {
  margin: 0;
}

.glossary-filter {
  max-inline-size: var(--measure);
}

.glossary-count {
  font-weight: var(--weight-bold);
}

.letters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.letter {
  display: inline-grid;
  place-items: center;
  min-inline-size: var(--size-control);
  min-block-size: var(--size-control);
  border: var(--border);
  background: var(--surface-raised);
  color: var(--text);
  text-decoration: none;
}

.letter:hover {
  background: var(--highlight);
}

.glossary-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  scroll-margin-block-start: var(--space-5);
}

.glossary-letter {
  margin: 0;
  font-size: var(--font-size-2xl);
}

.terms {
  display: grid;
  margin: 0;
  border: var(--border);
  background: var(--surface-raised);
}

.term {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
}

.term + .term {
  border-block-start: var(--border-dashed);
}

.term-name {
  font-family: var(--font-display);
  font-weight: var(--weight-bold);
}

.term-meaning,
.term-lesson {
  margin: 0;
}

.term-lesson {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}
</style>
