<script setup>
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import GrowthAnswer from '@/components/interview/GrowthAnswer.vue'
import MethodWorksheet from '@/components/interview/MethodWorksheet.vue'
import ModelAnswer from '@/components/interview/ModelAnswer.vue'
import OutputAnswer from '@/components/interview/OutputAnswer.vue'
import QuestionHints from '@/components/interview/QuestionHints.vue'
import RatingPicker from '@/components/interview/RatingPicker.vue'
import ListenButton from '@/components/readAloud/ListenButton.vue'
import ReadAloudPanel from '@/components/readAloud/ReadAloudPanel.vue'
import ReadAloudToggle from '@/components/readAloud/ReadAloudToggle.vue'
import RichText from '@/components/lesson/RichText.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { pickCode } from '@/content/schema'
import { bank, filterQuestions, filtersQuery, loadQuestion, readFilters, runnableOf, topicTitle } from '@/interview/bank'
import { questionType } from '@/interview/types'
import { setPageMeta } from '@/router'
import { lessonLocation } from '@/router/locations'
import { useInterviewStore } from '@/stores/interview'
import { plainText } from '@/utils/richText'
import { describeDay, dayKey } from '@/utils/days'

// One interview question: the question, a place to answer it (a worksheet,
// and for coding questions the editor with the tests), hints one at a time,
// the model answer part by part, and the learner's own rating.
const ExerciseWorkspace = defineAsyncComponent(() => import('@/components/playground/ExerciseWorkspace.vue'))

const props = defineProps({
  questionId: { type: String, required: true },
})

const route = useRoute()
const interview = useInterviewStore()
const state = ref('loading')
const loaded = ref(null)

async function load(id) {
  state.value = 'loading'
  try {
    loaded.value = await loadQuestion(id)
  } catch {
    loaded.value = null
    state.value = 'failed'
    setPageMeta('Question could not be loaded')
    return
  }
  if (!loaded.value) {
    state.value = 'missing'
    setPageMeta('Question not found', 'There is no interview question at this address on DSA Playground.')
    return
  }
  state.value = 'ready'
  const text = plainText(loaded.value.question.question)
  setPageMeta(text.length > 70 ? `${text.slice(0, 67).trimEnd()}…` : text, `An interview question: ${text}`)
}

watch(() => props.questionId, load, { immediate: true })

const question = computed(() => loaded.value?.question ?? null)
const entry = computed(() => loaded.value?.entry ?? null)
const type = computed(() => (question.value ? questionType(question.value.type) : null))

// The learner's answer while they are on the page. Only the rating is saved.
const predicted = ref('')
const chosen = ref({})
watch(() => props.questionId, () => {
  predicted.value = ''
  chosen.value = {}
})

const rating = computed({
  get: () => interview.ratingOf(props.questionId)?.rating ?? null,
  set: (value) => interview.rate(props.questionId, value),
})
const rated = computed(() => interview.ratingOf(props.questionId))
const ratedWhen = computed(() => (rated.value ? describeDay(dayKey(rated.value.at), dayKey(Date.now())) : ''))

// The filters the learner came from, so "next" and "back" stay in the same list.
const filters = computed(() => readFilters(route.query))
const list = computed(() => filterQuestions(bank, filters.value))
const position = computed(() => list.value.findIndex((candidate) => candidate.id === props.questionId))
const neighbour = (step) => (position.value === -1 ? null : list.value[position.value + step] ?? null)
const backQuery = computed(() => filtersQuery(filters.value))
const neighbourLocation = (target) => ({ name: 'interview-question', params: { questionId: target.id }, query: backQuery.value })
</script>

<template>
  <div class="container question-page">
    <nav class="question-trail" aria-label="Where you are">
      <RouterLink :to="{ name: 'interview', query: backQuery }">Interview practice</RouterLink>
      <template v-if="entry">
        <span aria-hidden="true">/</span>
        <span>{{ entry.crossTopic ? 'Across topics' : entry.lesson.moduleTitle }}</span>
      </template>
    </nav>

    <p v-if="state === 'loading'" role="status">Loading the question…</p>

    <div v-else-if="state === 'missing' || state === 'failed'" class="question-missing">
      <h1 class="display">{{ state === 'missing' ? 'Question not found' : 'The question could not be loaded' }}</h1>
      <p class="prose">
        {{ state === 'missing' ? 'There is no question at this address. It may have been renamed, or the address may be mistyped.' : 'Check your connection, then reload the page.' }}
      </p>
      <BaseButton variant="primary" :to="{ name: 'interview' }">See every question</BaseButton>
    </div>

    <template v-else-if="question">
      <header class="question-head" data-read-target>
        <p class="cluster question-tags">
          <BaseTag tone="ink">{{ type.label }}</BaseTag>
          <BaseTag>{{ question.level }}</BaseTag>
          <BaseTag v-if="rated" :tone="{ solid: 'success', shaky: 'warning', missed: 'danger' }[rated.rating]">You rated it {{ rated.rating }}</BaseTag>
          <ReadAloudToggle />
        </p>
        <ListenButton class="question-listen" label="Read the question aloud" />
        <ReadAloudPanel />
        <h1 class="question-title"><RichText :text="question.question" /></h1>
        <p v-if="entry.crossTopic" class="question-from">
          A question across topics: {{ entry.topics.map(topicTitle).join(', ') }}.
        </p>
        <p v-else class="question-from">
          From the lesson <RouterLink :to="lessonLocation(entry.lesson.id)">{{ entry.lesson.title }}</RouterLink>, which explains everything it needs.
        </p>
      </header>

      <CodeBlock v-if="question.snippet" class="question-snippet" :code="pickCode(question.snippet)" label="The code in question" />

      <section class="question-section" aria-labelledby="answer-title">
        <h2 id="answer-title" class="question-sub">Your answer</h2>

        <template v-if="question.type === 'coding'">
          <p class="prose">
            Write it in the editor and run the tests. Your code is kept on this device. Passing the tests does not count as
            a lesson exercise; rate yourself below once you have compared it with the model answer.
          </p>
          <ErrorBoundary what="The code editor">
            <ExerciseWorkspace :key="question.id" :exercise="runnableOf(question)" :title="type.task" />
          </ErrorBoundary>
        </template>

        <OutputAnswer v-else-if="question.type === 'output'" v-model="predicted" :question="question" checkable />

        <GrowthAnswer v-else-if="question.type === 'complexity' && question.answer" v-model="chosen" :question="question" checkable />

        <p v-else class="prose">
          Say your answer out loud, or write it in the worksheet below, before you open the model answer. Then rate yourself
          honestly: the rating is only for you.
        </p>

        <RevealBox summary="Work it through with the seven steps">
          <MethodWorksheet :question-id="question.id" />
        </RevealBox>
      </section>

      <section class="question-section" aria-labelledby="hints-title">
        <h2 id="hints-title" class="question-sub">Hints</h2>
        <ListenButton class="question-listen" scope="part" label="Read the hints shown aloud" />
        <QuestionHints :key="question.id" :hints="question.hints" />
      </section>

      <section class="question-section" aria-labelledby="model-title">
        <h2 id="model-title" class="question-sub">The model answer</h2>
        <ListenButton class="question-listen" scope="part" label="Read the parts of the answer shown aloud" />
        <ModelAnswer :key="question.id" :question="question" />
      </section>

      <section class="question-section question-rating" aria-labelledby="rate-title">
        <h2 id="rate-title" class="question-sub">How did it go?</h2>
        <RatingPicker v-model="rating" legend="Compared with the model answer, your answer was:" />
        <p class="question-rated" role="status">
          <template v-if="rated">
            Kept: {{ rated.rating }}, {{ ratedWhen }}.
            {{ rated.times > 1 ? `You have rated this question ${rated.times} times; the latest counts.` : '' }}
          </template>
          <template v-else>Not rated yet. A rating counts towards your weak topics on the dashboard.</template>
        </p>
        <BaseButton v-if="rated" size="sm" variant="ghost" @click="interview.clearRating(question.id)">Take back my rating</BaseButton>
      </section>

      <nav class="question-next cluster" aria-label="More questions">
        <BaseButton v-if="neighbour(-1)" :to="neighbourLocation(neighbour(-1))">Previous question</BaseButton>
        <BaseButton v-if="neighbour(1)" variant="primary" :to="neighbourLocation(neighbour(1))">
          Next question
          <BaseIcon name="arrow-right" size="sm" />
        </BaseButton>
        <BaseButton variant="ghost" :to="{ name: 'interview', query: backQuery }">Back to the list</BaseButton>
      </nav>
    </template>
  </div>
</template>

<style scoped>
.question-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-7);
}

.question-trail {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
}

.question-head {
  display: grid;
  gap: var(--space-3);
}

.question-tags,
.question-from {
  margin: 0;
}

.question-listen {
  justify-self: start;
}

.question-title {
  margin: 0;
  font-size: var(--font-size-2xl);
  line-height: var(--leading-heading);
}

.question-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-heavy);
}

.question-sub {
  margin: 0;
  font-size: var(--font-size-xl);
}

.question-section > .prose {
  margin: 0;
}

.question-rated {
  margin: 0;
  color: var(--text-soft);
}

.question-rating :deep(.button) {
  justify-self: start;
}
</style>
