<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { ALL, bank, bankTopics, countBy, filterQuestions, filtersQuery, readFilters, topicTitle } from '@/interview/bank'
import { METHOD_STEPS, RATINGS } from '@/interview/performance'
import { QUESTION_LEVELS, QUESTION_TYPES, questionType } from '@/interview/types'
import { lessonLocation, questionLocation } from '@/router/locations'
import { useInterviewStore } from '@/stores/interview'
import { useMockStore } from '@/stores/mock'
import { count } from '@/utils/words'

// The bank of every interview question. The filters are kept in the address,
// so a filtered list can be bookmarked, shared, and is still there after Back.
const route = useRoute()
const router = useRouter()
const interview = useInterviewStore()
const mocks = useMockStore()

/** How many questions are shown at first, and added by "Show more". */
const PAGE = 30

const filters = computed(() => readFilters(route.query))
const shown = computed(() => filterQuestions(bank, filters.value))
const limit = ref(PAGE)
watch(filters, () => (limit.value = PAGE))
const visible = computed(() => shown.value.slice(0, limit.value))

// Each menu shows how many questions each choice would give with the other filters as they are.
const countsFor = (name) => countBy(filterQuestions(bank, { ...filters.value, [name]: ALL }), name)
const option = (value, label, counts) => ({ value, label: `${label} (${counts[value] ?? 0})` })

const topicOptions = computed(() => {
  const counts = countsFor('topic')
  const total = filterQuestions(bank, { ...filters.value, topic: ALL }).length
  return [{ value: ALL, label: `Every topic (${total})` }, ...bankTopics.map((topic) => option(topic.id, topic.title, counts))]
})
const levelOptions = computed(() => {
  const counts = countsFor('level')
  const total = filterQuestions(bank, { ...filters.value, level: ALL }).length
  return [{ value: ALL, label: `Every level (${total})` }, ...QUESTION_LEVELS.map((level) => option(level.id, level.label, counts))]
})
const typeOptions = computed(() => {
  const counts = countsFor('type')
  const total = filterQuestions(bank, { ...filters.value, type: ALL }).length
  return [{ value: ALL, label: `Every type (${total})` }, ...QUESTION_TYPES.map((type) => option(type.id, type.label, counts))]
})

function setFilter(name, value) {
  router.replace({ query: filtersQuery({ ...filters.value, [name]: value }) })
}

const filtered = computed(() => Object.values(filters.value).some((value) => value !== ALL))
const clear = () => router.replace({ query: {} })

const ratingLabel = (id) => RATINGS.find((rating) => rating.id === id)?.label
const ratingTone = { solid: 'success', shaky: 'warning', missed: 'danger' }
const where = (entry) => (entry.crossTopic ? `Across topics: ${entry.topics.map(topicTitle).join(', ')}` : entry.lesson.title)

const summary = computed(() => {
  const showing = shown.value.length
  if (!filtered.value) return `All ${count(bank.length, 'question')}.`
  return showing === 0 ? 'No question matches these filters.' : `${count(showing, 'question')} match these filters, of ${bank.length} in all.`
})
</script>

<template>
  <div class="container interview">
    <header class="split interview-intro">
      <div>
        <BaseTag class="tilt-left" tone="cobalt">Practise for interviews</BaseTag>
        <h1 class="display interview-title">Interview practice</h1>
        <p class="lead prose">
          {{ bank.length }} questions of the kind interviewers ask, from every topic, at three levels. Each has hints you
          open one at a time, then a full model answer in the order an interviewer would want to hear it. Coding questions
          run against tests, here in your browser.
        </p>
      </div>

      <div class="stack interview-side">
        <BaseCard class="tilt-right" tone="highlight" label="Against the clock">
          <h2 class="side-title">Mock interview</h2>
          <p v-if="mocks.active">You have a mock interview under way. Its clock is {{ mocks.active.pausedAt ? 'paused' : 'still running' }}.</p>
          <p v-else>A few questions, one at a time, with a timer. Answers are marked by running them where they can be, and you get a report.</p>
          <BaseButton variant="primary" :to="{ name: 'mock' }">
            {{ mocks.active ? 'Go back to it' : 'Set one up' }}
            <BaseIcon name="arrow-right" size="sm" />
          </BaseButton>
        </BaseCard>
        <p class="side-method">
          Every question page has a worksheet for the seven steps: {{ METHOD_STEPS.map((step) => step.title.toLowerCase()).join(', ') }}.
          <RouterLink :to="lessonLocation('the-seven-steps')">The lesson explains the method.</RouterLink>
        </p>
      </div>
    </header>

    <BaseCallout v-if="!interview.canSave" kind="warning" title="Your ratings cannot be saved on this device">
      <p>This browser is not letting the site store anything, so how you rate your answers will be forgotten when you close this tab.</p>
    </BaseCallout>

    <section class="bank" aria-labelledby="bank-title">
      <h2 id="bank-title" class="sr-only">The questions</h2>
      <form class="filters" aria-label="Filter the questions" @submit.prevent>
        <BaseField :model-value="filters.topic" type="select" label="Topic" :options="topicOptions" @update:model-value="setFilter('topic', $event)" />
        <BaseField :model-value="filters.level" type="select" label="Level" :options="levelOptions" @update:model-value="setFilter('level', $event)" />
        <BaseField :model-value="filters.type" type="select" label="Type" :options="typeOptions" @update:model-value="setFilter('type', $event)" />
        <BaseButton v-if="filtered" class="filters-clear" size="sm" variant="ghost" @click="clear">
          <BaseIcon name="close" size="sm" />
          Clear the filters
        </BaseButton>
      </form>

      <p class="bank-count" role="status">{{ summary }}</p>

      <ol v-if="visible.length > 0" class="bank-list">
        <li v-for="entry in visible" :key="entry.id" class="bank-item">
          <RouterLink class="bank-link" :to="{ ...questionLocation(entry.id), query: filtersQuery(filters) }">{{ entry.question }}</RouterLink>
          <p class="bank-where">{{ where(entry) }}</p>
          <p class="cluster bank-tags">
            <BaseTag tone="ink">{{ questionType(entry.type).label }}</BaseTag>
            <BaseTag>{{ entry.level }}</BaseTag>
            <BaseTag v-if="entry.type === 'coding'" tone="cobalt">Runs against tests</BaseTag>
            <BaseTag v-if="interview.ratingOf(entry.id)" :tone="ratingTone[interview.ratingOf(entry.id).rating]">
              You rated it {{ ratingLabel(interview.ratingOf(entry.id).rating).toLowerCase() }}
            </BaseTag>
          </p>
        </li>
      </ol>

      <EmptyState v-else label="No questions">
        <p>Nothing matches every filter at once. Widen one of them, or clear them all.</p>
        <template #action>
          <BaseButton size="sm" @click="clear">Clear the filters</BaseButton>
        </template>
      </EmptyState>

      <div v-if="shown.length > visible.length" class="bank-more">
        <BaseButton @click="limit += PAGE">Show {{ Math.min(PAGE, shown.length - visible.length) }} more</BaseButton>
        <p class="bank-shown mono">Showing {{ visible.length }} of {{ shown.length }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.interview {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}

.interview-title {
  margin-block: var(--space-4) var(--space-5);
}

.interview-side {
  --stack-gap: var(--space-5);
}

.side-title {
  margin-block: 0 var(--space-3);
  font-size: var(--font-size-lg);
}

.side-method {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.bank {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}

.filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: var(--space-4);
  align-items: end;
  padding: var(--space-5);
  border: var(--border-heavy);
  box-shadow: var(--shadow-md);
  background: var(--surface-raised);
}

.filters-clear {
  justify-self: start;
}

.bank-count {
  margin: 0;
  font-weight: var(--weight-bold);
}

.bank-list {
  display: grid;
  margin: 0;
  padding: 0;
  border: var(--border);
  background: var(--surface-raised);
  list-style: none;
}

.bank-item {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
}

.bank-item + .bank-item {
  border-block-start: var(--border-dashed);
}

.bank-link {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  line-height: var(--leading-heading);
}

.bank-where,
.bank-tags {
  margin: 0;
}

.bank-where {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.bank-more {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
}

.bank-shown {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}
</style>
