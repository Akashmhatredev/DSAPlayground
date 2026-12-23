<script setup>
import { computed, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import RichText from '@/components/lesson/RichText.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { findLesson, lessonCatalog } from '@/content/lessons'
import { bank, topicTitle } from '@/interview/bank'
import { questionType } from '@/interview/types'
import { lessonLocation, questionLocation } from '@/router/locations'
import { MIN_QUERY, buildSearchIndex, groupResults, search } from '@/search/search'
import { count } from '@/utils/words'

// Search across every lesson, every word the course teaches and every
// interview question. The query is kept in the address (?q=…), so a search can
// be shared, and Back returns to it.
const route = useRoute()
const router = useRouter()
const field = useTemplateRef('field')

/** The most results shown in each group, before "show all". */
const GROUP_LIMIT = 12

const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const index = shallowRef(null)
const failed = ref(false)

// The words and the summaries are fetched with this page only.
onMounted(async () => {
  if (!query.value) field.value?.focus()
  try {
    const [{ default: glossary }, { default: summaries }] = await Promise.all([import('virtual:glossary'), import('virtual:lesson-summaries')])
    index.value = buildSearchIndex({
      lessons: lessonCatalog.map((lesson) => ({ ...lesson, summary: summaries[lesson.id] ?? '' })),
      terms: glossary.filter((entry) => findLesson(entry.lessonId)).map((entry) => ({ ...entry, lessonTitle: findLesson(entry.lessonId).title })),
      questions: bank.map((entry) => ({ ...entry, topicTitles: entry.topics.map(topicTitle), lessonTitle: entry.lesson?.title ?? '' })),
    })
  } catch {
    failed.value = true
  }
})

// The address follows the box, a moment after typing stops.
let timer = null
watch(query, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => router.replace({ query: value.trim() ? { q: value } : {} }), 300)
})
watch(
  () => route.query.q,
  (value) => {
    const text = typeof value === 'string' ? value : ''
    if (text !== query.value) query.value = text
  },
)

const results = computed(() => (index.value ? search(index.value, query.value) : []))
const groups = computed(() => groupResults(results.value))
const expanded = ref({})
watch(query, () => (expanded.value = {}))

const summary = computed(() => {
  if (failed.value) return ''
  if (!index.value) return 'Getting the search ready…'
  if (query.value.trim().length < MIN_QUERY) return `Type at least ${MIN_QUERY} letters.`
  if (results.value.length === 0) return `Nothing matches “${query.value.trim()}”.`
  return `${count(results.value.length, 'result')} for “${query.value.trim()}”: ${groups.value.map((group) => `${group.results.length} in ${group.label.toLowerCase()}`).join(', ')}.`
})
</script>

<template>
  <div class="container search-page">
    <header class="search-head">
      <BaseTag class="tilt-left" tone="cobalt">Find anything</BaseTag>
      <h1 class="display search-title">Search</h1>
      <form class="search-form" role="search" @submit.prevent>
        <label class="label search-label" for="search-box">Search lessons, words and interview questions</label>
        <input
          id="search-box"
          ref="field"
          v-model="query"
          class="search-box"
          type="search"
          autocomplete="off"
          spellcheck="false"
          placeholder="hash table, recursion, binary search…"
          aria-describedby="search-summary"
        />
      </form>
      <p id="search-summary" class="search-summary" role="status">{{ summary }}</p>
    </header>

    <p v-if="failed" class="search-failed" role="alert">The search could not be loaded. Check your connection and reload the page.</p>

    <section v-for="group in groups" :key="group.id" class="search-group" :aria-labelledby="`group-${group.id}`">
      <h2 :id="`group-${group.id}`" class="search-group-title">
        {{ group.label }} <span class="mono search-group-count">{{ group.results.length }}</span>
      </h2>
      <ul class="search-list">
        <li v-for="result in expanded[group.id] ? group.results : group.results.slice(0, GROUP_LIMIT)" :key="`${result.kind}-${result.item.id ?? result.item.term}`" class="search-item">
          <template v-if="result.kind === 'lesson'">
            <RouterLink class="search-link" :to="lessonLocation(result.item.id)">{{ result.item.title }}</RouterLink>
            <span class="search-meta">{{ result.item.moduleTitle }}</span>
            <span class="search-text">{{ result.item.summary }}</span>
          </template>
          <template v-else-if="result.kind === 'term'">
            <RouterLink class="search-link" :to="lessonLocation(result.item.lessonId)">{{ result.item.term }}</RouterLink>
            <span class="search-meta">Taught in {{ result.item.lessonTitle }}</span>
            <span class="search-text"><RichText :text="result.item.meaning" /></span>
          </template>
          <template v-else>
            <RouterLink class="search-link" :to="questionLocation(result.item.id)">{{ result.item.question }}</RouterLink>
            <span class="search-meta">{{ questionType(result.item.type).label }} · {{ result.item.level }} · {{ result.item.topicTitles.join(', ') }}</span>
          </template>
        </li>
      </ul>
      <button v-if="group.results.length > GROUP_LIMIT && !expanded[group.id]" type="button" class="search-more label" @click="expanded = { ...expanded, [group.id]: true }">
        Show all {{ group.results.length }} {{ group.label.toLowerCase() }}
      </button>
    </section>

    <EmptyState v-if="index && query.trim().length >= MIN_QUERY && results.length === 0" label="No results">
      <p>Try a shorter word, or the start of one: “sort” finds every sort. The <RouterLink :to="{ name: 'glossary' }">glossary</RouterLink> lists every word the course teaches.</p>
    </EmptyState>
  </div>
</template>

<style scoped>
.search-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.search-head {
  display: grid;
  gap: var(--space-4);
}

.search-title {
  margin-block: var(--space-4) 0;
}

.search-form {
  display: grid;
  gap: var(--space-2);
  max-inline-size: var(--measure);
}

.search-box {
  inline-size: 100%;
  min-block-size: var(--size-control);
  padding: var(--space-3) var(--space-4);
  border: var(--border-heavy);
  box-shadow: var(--shadow-md);
  background: var(--surface-raised);
  color: var(--text);
  font: inherit;
  font-size: var(--font-size-md);
}

.search-summary,
.search-failed {
  margin: 0;
  font-weight: var(--weight-bold);
}

.search-group {
  display: grid;
  gap: var(--space-3);
}

.search-group-title {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  margin: 0;
  font-size: var(--font-size-lg);
}

.search-group-count {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.search-list {
  display: grid;
  margin: 0;
  padding: 0;
  border: var(--border);
  background: var(--surface-raised);
  list-style: none;
}

.search-item {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
}

.search-item + .search-item {
  border-block-start: var(--border-dashed);
}

.search-link {
  font-family: var(--font-display);
  font-weight: var(--weight-bold);
}

.search-meta {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.search-more {
  justify-self: start;
  min-block-size: var(--size-control);
  padding: var(--space-2) var(--space-4);
  border: var(--border);
  background: var(--surface-raised);
  color: var(--text);
  cursor: pointer;
}
</style>
