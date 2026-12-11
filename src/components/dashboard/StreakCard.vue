<script setup>
import { computed } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import { describeDay } from '@/utils/days'
import { count, listInWords } from '@/utils/words'

const props = defineProps({
  /** From the progress store: { current, longest, lastActiveDay, activeToday }. */
  streak: { type: Object, required: true },
  /** The most recent days, oldest first: [{ day, active, isToday }]. */
  activity: { type: Array, required: true },
  /** Today as a day key. */
  today: { type: String, required: true },
})

const days = (number) => count(number, 'day')

// One plain sentence on where the streak stands and what keeps it going.
const status = computed(() => {
  const { current, lastActiveDay, activeToday } = props.streak
  if (lastActiveDay === null) return 'No active days yet.'
  if (current === 0) return `Last active ${describeDay(lastActiveDay, props.today)}. Finish something to start again.`
  return activeToday
    ? 'Today is counted. Come back tomorrow to keep it going.'
    : 'Finish something today to keep it going.'
})

// The strip of boxes is one picture; this says in words what it shows.
const activityLabel = computed(() => {
  const active = props.activity.filter((entry) => entry.active)
  const span = `The last ${days(props.activity.length)}`
  if (active.length === 0) return `${span}: no active days.`

  const names = active.map((entry) => describeDay(entry.day, props.today))
  return `${span}: active on ${active.length}, ${listInWords(names)}.`
})
</script>

<template>
  <BaseCard as="section" class="streak" aria-labelledby="streak-title">
    <h2 id="streak-title" class="streak-title">Streak</h2>

    <p class="streak-count">
      <span class="streak-number display">{{ streak.current }}</span>
      {{ ' ' }}
      <span class="streak-unit">{{ streak.current === 1 ? 'day' : 'days' }} in a row</span>
    </p>
    <p class="streak-status">{{ status }}</p>

    <div class="days" role="img" :aria-label="activityLabel">
      <span
        v-for="entry in activity"
        :key="entry.day"
        class="day"
        :class="{ 'is-active': entry.active, 'is-today': entry.isToday }"
      />
    </div>
    <!-- The picture above already says this to screen readers. -->
    <p class="days-caption mono" aria-hidden="true">
      <span>{{ days(activity.length - 1) }} ago</span>
      {{ ' ' }}
      <span>today</span>
    </p>

    <p class="streak-longest">
      <span class="label">Longest so far</span>
      {{ ' ' }}
      <span class="streak-longest-value">{{ days(streak.longest) }}</span>
    </p>

    <p class="streak-rule">
      <span class="label">How it is counted</span>
      A day counts when you finish a lesson, solve an exercise or take a quiz. Days in a row add
      up. Miss a whole day and the count starts again.
    </p>
  </BaseCard>
</template>

<style scoped>
.streak-title {
  margin-block-end: var(--space-2);
  font-size: var(--font-size-lg);
  font-stretch: normal;
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}

.streak-count {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
  margin: 0 0 var(--space-3);
}

.streak-number {
  color: var(--text-accent);
  font-size: var(--font-size-3xl);
}

.streak-unit {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
}

.streak-status {
  margin-block-end: var(--space-5);
}

/* One box per day, oldest on the left. A day with activity is stamped in ink. */
.days,
.days-caption {
  /* Kept narrow so the boxes stay small when the card is wide. */
  max-inline-size: 24rem;
}

.days {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: var(--space-1);
}

.day {
  aspect-ratio: 1;
  border: var(--border-light);
  background: var(--surface-page);
}

.day.is-active {
  background: var(--surface-inverse);
}

/* Today is underlined in orange, whether or not it is active yet. */
.day.is-today {
  box-shadow: 0 var(--offset-sm) 0 var(--accent);
}

.days-caption {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  margin: var(--space-2) 0 var(--space-5);
  color: var(--text-soft);
}

.streak-longest {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-3);
  margin: 0;
  padding-block: var(--space-3);
  border-block: var(--border-dashed);
}

.streak-longest-value {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-black);
}

.streak-rule {
  margin: var(--space-4) 0 0;
  font-size: var(--font-size-sm);
}

.streak-rule .label {
  display: block;
  margin-block-end: var(--space-1);
}
</style>
