<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import LessonExperiment from '@/components/lesson/LessonExperiment.vue'
import LessonLearn from '@/components/lesson/LessonLearn.vue'
import LessonUnderstand from '@/components/lesson/LessonUnderstand.vue'
import RichText from '@/components/lesson/RichText.vue'
import { DEFAULT_PHASE, findPhase, lessonPhases, nextPhase } from '@/components/lesson/sections'
import ReadAloudPanel from '@/components/readAloud/ReadAloudPanel.vue'
import ReadAloudToggle from '@/components/readAloud/ReadAloudToggle.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { levels } from '@/content/curriculum'
import { lessonPlace, loadLesson } from '@/content/lessons'
import { readingMinutes } from '@/content/schema'
import { PASS_MARK } from '@/quiz/check'
import { setPageMeta } from '@/router'
import { lessonLocation } from '@/router/locations'
import { useProgressStore } from '@/stores/progress'
import { plainText } from '@/utils/richText'

const props = defineProps({
  /** The lesson to show, from the address: /learn/<lessonId>. */
  lessonId: { type: String, required: true },
  /** Which of the three phases to show, from the address: /learn/<lessonId>/<phase>. */
  phase: { type: String, default: DEFAULT_PHASE },
})

const progress = useProgressStore()
const views = { learn: LessonLearn, experiment: LessonExperiment, understand: LessonUnderstand }

// What the curriculum knows about this lesson: its title, its topic, its
// neighbours. Null when the address names a lesson that does not exist.
const place = computed(() => lessonPlace(props.lessonId))
const level = computed(() => levels.find((candidate) => candidate.id === place.value?.module.level))

const current = computed(() => findPhase(props.phase) ?? findPhase(DEFAULT_PHASE))
const following = computed(() => nextPhase(current.value.id))
const done = computed(() => progress.phasesOf(props.lessonId))

// The lesson's content, fetched on its own. `status` is one of:
// loading, ready, failed (the lesson exists but could not be fetched).
const lesson = shallowRef(null)
const status = ref('loading')

/** The tab title: the lesson, and the phase when it is not the first one. */
function showTitle() {
  if (!lesson.value) return
  const title = current.value.id === DEFAULT_PHASE ? lesson.value.title : `${lesson.value.title}: ${current.value.title}`
  setPageMeta(title, plainText(lesson.value.summary))
}

async function load() {
  const id = props.lessonId
  lesson.value = null

  if (!place.value) {
    setPageMeta('Lesson not found', 'There is no lesson at this address on DSA Playground.')
    return
  }

  status.value = 'loading'
  try {
    const loaded = await loadLesson(id)
    // The learner may have moved on to another lesson while this one was loading.
    if (id !== props.lessonId) return
    if (!loaded) throw new Error(`The lesson "${id}" is in the curriculum but has no content.`)

    lesson.value = loaded
    status.value = 'ready'
    showTitle()
    // Opening a lesson is the activity the dashboard calls "opened".
    progress.visitLesson(id)
  } catch {
    if (id === props.lessonId) status.value = 'failed'
  }
}

watch(() => props.lessonId, load, { immediate: true })
// Moving between phases is a new address, so the router has just put the
// route's own title back. Set the lesson's again.
watch(() => props.phase, showTitle, { flush: 'post' })

const minutes = computed(() => (lesson.value ? readingMinutes(lesson.value) : null))
const finished = computed(() => progress.isCompleted(props.lessonId))
const bookmarked = computed(() => progress.isBookmarked(props.lessonId))

function toggleFinished() {
  if (finished.value) progress.uncompleteLesson(props.lessonId)
  else progress.completeLesson(props.lessonId)
}

// Following a run to its last step is what makes the Experiment phase done.
const phaseEvents = computed(() =>
  current.value.id === 'experiment' ? { finished: () => progress.completePhase(props.lessonId, 'experiment') } : {},
)

// What a learner has to do for each phase to count as done, in plain words.
const doneWhen = {
  learn: 'Done when you reach the end and move on.',
  experiment: 'Done when you have followed a run to its last step, or changed a setting and seen what it does.',
  understand: `Done when you pass the quiz with ${PASS_MARK}% or more.`,
}
</script>

<template>
  <div v-if="!place" class="container stack stack-loose">
    <!-- ----------------------------------------- No lesson at this address -->
    <div>
      <BaseTag class="tilt-left" tone="danger">No such lesson</BaseTag>
    </div>
    <h1>Lesson not found</h1>
    <p class="lead prose">
      There is no lesson called <code>{{ lessonId }}</code
      >. It may have been renamed, or the address may have a typing mistake in it.
    </p>
    <div>
      <BaseButton variant="primary" :to="{ name: 'learn' }">
        <BaseIcon name="arrow-left" size="sm" />
        See every lesson on the curriculum map
      </BaseButton>
    </div>
  </div>

  <article v-else class="container lesson">
    <!-- ---------------------------------------------------------- Header -->
    <header class="lesson-head">
      <p class="lesson-trail label">
        <RouterLink :to="{ name: 'learn', hash: `#topic-${place.module.id}` }">{{ place.module.title }}</RouterLink>
        {{ ' ' }}
        <span>Lesson {{ place.number }} of {{ place.total }}</span>
      </p>
      <h1 class="lesson-title">{{ place.lesson.title }}</h1>
      <p v-if="lesson" class="lead prose lesson-summary"><RichText :text="lesson.summary" /></p>

      <div class="cluster lesson-meta">
        <BaseTag v-if="level" tone="cobalt">{{ level.title }}</BaseTag>
        <BaseTag v-if="minutes">About {{ minutes }} minutes to read</BaseTag>
        <BaseTag v-if="finished" tone="success">Finished</BaseTag>
        <BaseButton size="sm" :pressed="bookmarked" @click="progress.toggleBookmark(lessonId)">
          <BaseIcon name="bookmark" size="sm" />
          Bookmark
        </BaseButton>
        <ReadAloudToggle />
      </div>
      <ReadAloudPanel class="lesson-read" />
    </header>

    <!-- ---------------------------------------------------------- Phases -->
    <nav class="phases" aria-label="Parts of this lesson">
      <ol class="phase-list">
        <li v-for="(entry, index) in lessonPhases" :key="entry.id" class="phase">
          <RouterLink
            class="phase-link"
            :class="{ 'is-current': entry.id === current.id }"
            :to="lessonLocation(lessonId, entry.id)"
            :aria-current="entry.id === current.id ? 'step' : undefined"
          >
            <span class="phase-top">
              <span class="phase-number label">{{ index + 1 }}</span>
              {{ ' ' }}
              <span class="phase-title">{{ entry.title }}</span>
              {{ ' ' }}
              <BaseTag v-if="done[entry.id]" tone="success">Done</BaseTag>
            </span>
            {{ ' ' }}
            <span class="phase-summary">{{ entry.summary }}</span>
          </RouterLink>
        </li>
      </ol>
    </nav>

    <BaseCallout v-if="!progress.canSave" kind="warning" title="Your progress cannot be saved on this device">
      <p>
        This browser is not letting the site store anything, which happens in some private windows and when storage is
        full or switched off. You can read and practise as usual, but what you finish and bookmark will be forgotten
        when you close this tab.
      </p>
    </BaseCallout>

    <!-- ------------------------------------------------------------ Body -->
    <p v-if="status === 'loading'" class="lesson-wait" role="status">Loading the lesson…</p>

    <BaseCallout v-else-if="status === 'failed'" kind="warning" title="This lesson could not be loaded">
      <p>The lesson exists, but its content did not arrive. Check your connection and try again.</p>
      <BaseButton @click="load">Try again</BaseButton>
    </BaseCallout>

    <div v-else class="lesson-layout" :class="{ 'is-wide': current.sections.length < 2 }">
      <nav v-if="current.sections.length > 1" class="lesson-nav" aria-label="On this page">
        <h2 class="lesson-nav-title label">On this page</h2>
        <ol class="lesson-nav-list">
          <li v-for="section in current.sections" :key="section.id">
            <a :href="`#${section.id}`">{{ section.title }}</a>
          </li>
        </ol>
      </nav>

      <component :is="views[current.id]" :lesson="lesson" v-on="phaseEvents" />
    </div>

    <!-- ---------------------------------------------------------- Footer -->
    <footer v-if="status === 'ready'" class="lesson-foot">
      <!-- On to the next phase -->
      <BaseCard v-if="following" class="lesson-onward" tone="ink" shadow="accent" :label="`Next: ${following.title}`">
        <h2 class="lesson-onward-title">{{ current.id === 'learn' ? 'Read it? Now run it.' : 'Now check yourself.' }}</h2>
        <p class="prose">{{ following.summary }}</p>
        <p class="lesson-onward-rule">{{ current.title }}: {{ doneWhen[current.id].toLowerCase() }}</p>
        <BaseButton
          variant="primary"
          :to="lessonLocation(lessonId, following.id)"
          @click="current.id === 'learn' && progress.completePhase(lessonId, 'learn')"
        >
          Go to {{ following.title }}
          <BaseIcon name="arrow-right" size="sm" />
        </BaseButton>
      </BaseCard>

      <BaseCard class="lesson-finish" tone="highlight" label="Finishing">
        <h2 class="lesson-finish-title">Finished this lesson?</h2>
        <p class="prose">
          Passing the quiz in Understand marks the lesson as finished. You can also mark it yourself here. Either way it
          counts towards your progress and your streak on the
          <RouterLink :to="{ name: 'dashboard' }">dashboard</RouterLink>. Press again to take it back.
        </p>
        <BaseButton variant="primary" :pressed="finished" @click="toggleFinished">
          <BaseIcon name="check" size="sm" />
          I have finished this lesson
        </BaseButton>
      </BaseCard>

      <nav class="lesson-turn" aria-label="Lessons">
        <RouterLink v-if="place.previous" class="turn turn-previous" :to="lessonLocation(place.previous.id)">
          <span class="label">
            <BaseIcon name="arrow-left" size="sm" />
            Previous lesson
          </span>
          {{ ' ' }}
          <span class="turn-title">{{ place.previous.title }}</span>
        </RouterLink>
        <RouterLink v-else class="turn turn-previous" :to="{ name: 'learn' }">
          <span class="label">
            <BaseIcon name="arrow-left" size="sm" />
            This is the first lesson
          </span>
          {{ ' ' }}
          <span class="turn-title">See the whole curriculum</span>
        </RouterLink>

        <RouterLink v-if="place.next" class="turn turn-next" :to="lessonLocation(place.next.id)">
          <span class="label">
            Next lesson
            <BaseIcon name="arrow-right" size="sm" />
          </span>
          {{ ' ' }}
          <span class="turn-title">{{ place.next.title }}</span>
        </RouterLink>
        <RouterLink v-else class="turn turn-next" :to="{ name: 'learn' }">
          <span class="label">
            No more lessons yet
            <BaseIcon name="arrow-right" size="sm" />
          </span>
          {{ ' ' }}
          <span class="turn-title">See what is coming</span>
        </RouterLink>
      </nav>
    </footer>
  </article>
</template>

<style scoped>
.lesson {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}

/* ------------------------------------------------------------------ Header */

.lesson-trail {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-4);
  margin: 0 0 var(--space-4);
}

.lesson-title {
  margin-block-end: var(--space-4);
}

.lesson-summary {
  margin-block-end: var(--space-5);
}

.lesson-read {
  margin-block-start: var(--space-5);
}

.lesson-wait {
  margin: 0;
  font-family: var(--font-mono);
}

/* ------------------------------------------------------------------ Phases */

.phase-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.phase {
  margin: 0;
}

.phase-link {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  block-size: 100%;
  padding: var(--space-4);
  border: var(--border);
  background: var(--surface-raised);
  color: var(--text);
  text-decoration: none;
}

.phase-link:hover {
  background: var(--highlight);
}

/* The phase you are in is stamped in ink and lifted off the page. */
.phase-link.is-current {
  --focus: var(--focus-on-dark);

  box-shadow: var(--shadow-accent);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.phase-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
}

.phase-number {
  padding: 0 var(--space-2);
  border: var(--border-thin) solid currentColor;
}

.phase-title {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
}

.phase-summary {
  font-size: var(--font-size-sm);
  line-height: var(--leading-heading);
}

/* ------------------------------------------------------------------- Body */

.lesson-layout {
  display: grid;
  grid-template-columns: minmax(0, 14rem) minmax(0, 1fr);
  gap: var(--space-7);
  align-items: start;
}

/* A phase with a single section needs no list of sections, and gets the full width. */
.lesson-layout.is-wide {
  grid-template-columns: minmax(0, 1fr);
}

/* The list of sections follows the reader down the page. */
.lesson-nav {
  position: sticky;
  inset-block-start: var(--space-5);
  max-block-size: calc(100vh - 2 * var(--space-5));
  overflow-y: auto;
  padding: var(--space-4);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
}

.lesson-nav-title {
  margin: 0 0 var(--space-3);
  font-family: var(--font-mono);
  font-stretch: normal;
}

.lesson-nav-list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: section;
  font-size: var(--font-size-sm);
  line-height: var(--leading-heading);
}

.lesson-nav-list li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-2);
  margin: 0;
  counter-increment: section;
}

.lesson-nav-list li::before {
  content: counter(section, decimal-leading-zero);
  color: var(--text-accent);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
}

/* ----------------------------------------------------------------- Footer */

.lesson-foot {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-7);
}

.lesson-onward,
.lesson-finish {
  max-inline-size: 44rem;
}

.lesson-onward-title,
.lesson-finish-title {
  font-size: var(--font-size-xl);
}

.lesson-onward-rule {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
}

.lesson-finish {
  rotate: var(--tilt-left);
}

.lesson-turn {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-5);
}

.turn {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
  color: var(--text);
  text-decoration: none;
}

.turn:hover {
  background: var(--highlight);
}

.turn .label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-soft);
}

.turn-title {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
}

.turn-next {
  align-items: flex-end;
  text-align: end;
}

/* ------------------------------------------------------------ Small screens */

@media (max-width: 60rem) {
  .lesson-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-6);
  }

  /* No longer beside the text, so it stays put at the top instead of following. */
  .lesson-nav {
    position: static;
    max-block-size: none;
  }

  .lesson-nav-list {
    grid-template-columns: repeat(auto-fill, minmax(min(13rem, 100%), 1fr));
  }
}

@media (max-width: 40rem) {
  .phase-list,
  .lesson-turn {
    grid-template-columns: minmax(0, 1fr);
  }

  .phase-link {
    block-size: auto;
  }

  .turn-next {
    align-items: flex-start;
    text-align: start;
  }
}
</style>
