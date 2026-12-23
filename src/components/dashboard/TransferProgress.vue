<script setup>
// Moving everything recorded to another device: save it to a file, or load a
// file saved here or elsewhere. Loading shows what the file holds and asks
// before replacing anything; a file that is not right is refused and nothing
// changes.
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseDialog from '@/components/ui/BaseDialog.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { MAX_FILE, applyImport, buildExport, exportFileName, readImport } from '@/services/transfer'
import { storage } from '@/services/storage'
import { useInterviewStore } from '@/stores/interview'
import { useMockStore } from '@/stores/mock'
import { usePlaygroundStore } from '@/stores/playground'
import { useProgressStore } from '@/stores/progress'
import { useRevisionStore } from '@/stores/revision'
import { dayKey, describeDay } from '@/utils/days'
import { count, listInWords } from '@/utils/words'

const stores = {
  progress: useProgressStore(),
  interview: useInterviewStore(),
  mock: useMockStore(),
  revision: useRevisionStore(),
  playground: usePlaygroundStore(),
}

const message = ref('')
const picker = useTemplateRef('picker')
const pending = ref(null)
const confirming = ref(false)
const note = useTemplateRef('note')

async function say(text) {
  message.value = text
  await nextTick()
  note.value?.focus()
}

function save() {
  // Anything still waiting to be written goes first, so the file is complete.
  stores.playground.flush()
  stores.interview.flush()
  const file = buildExport(storage.read)
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = exportFileName()
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  say(Object.keys(file.parts).length === 0 ? 'There is nothing recorded yet, so the file holds no progress.' : `Saved as ${link.download}. Keep it somewhere you can reach from the other device.`)
}

async function chosen(event) {
  const [file] = event.target.files ?? []
  event.target.value = ''
  if (!file) return
  if (file.size > MAX_FILE) return say('That file is far too big to be progress saved by this site. Nothing was changed.')
  let text
  try {
    text = await file.text()
  } catch {
    return say('That file could not be read. Nothing was changed.')
  }
  const result = readImport(text)
  if (!result.ok) return say(`${result.reason} Nothing was changed.`)
  pending.value = result
  confirming.value = true
}

const contents = computed(() => {
  const summary = pending.value?.summary
  if (!summary) return []
  return [
    [summary.lessonsOpened, `${count(summary.lessonsOpened, 'lesson')} opened`],
    [summary.lessonsFinished, `${count(summary.lessonsFinished, 'lesson')} finished`],
    [summary.exercisesSolved, `${count(summary.exercisesSolved, 'exercise')} solved`],
    [summary.quizzesTaken, count(summary.quizzesTaken, 'quiz result')],
    [summary.bookmarks, count(summary.bookmarks, 'bookmark')],
    [summary.activeDays, count(summary.activeDays, 'active day')],
    [summary.ratings, count(summary.ratings, 'interview rating')],
    [summary.mockInterviews, count(summary.mockInterviews, 'mock interview')],
    [summary.reviews, count(summary.reviews, 'revision review')],
    [summary.drafts, `code kept for ${count(summary.drafts, 'exercise')}`],
  ]
    .filter(([number]) => number > 0)
    .map(([, words]) => words)
})

const madeWhen = computed(() => (pending.value?.exportedAt ? describeDay(dayKey(pending.value.exportedAt), dayKey(Date.now())) : null))

function load() {
  applyImport(pending.value.parts, stores)
  confirming.value = false
  const held = contents.value
  pending.value = null
  say(held.length > 0 ? `Loaded: ${listInWords(held)}.` : 'Loaded. The file held no progress, so everything here is now empty.')
}

function cancel() {
  confirming.value = false
  pending.value = null
}
</script>

<template>
  <section id="move" class="transfer" aria-labelledby="transfer-title">
    <h2 id="transfer-title" class="transfer-title">Move your progress</h2>
    <p class="prose">
      Everything is kept on this device only. To carry on elsewhere, save it to a file here and load the file there:
      lessons, quizzes, exercises, bookmarks, interview ratings, mock interviews, revision and the code you wrote.
    </p>
    <div class="cluster">
      <BaseButton @click="save">
        <BaseIcon name="bookmark" size="sm" />
        Save to a file
      </BaseButton>
      <BaseButton @click="picker?.click()">
        <BaseIcon name="plus" size="sm" />
        Load from a file
      </BaseButton>
      <input ref="picker" class="sr-only" type="file" accept="application/json,.json" tabindex="-1" aria-hidden="true" @change="chosen" />
    </div>
    <p v-if="message" ref="note" class="transfer-note" role="status" tabindex="-1">{{ message }}</p>

    <BaseDialog :open="confirming" title="Replace what is on this device?" @update:open="!$event && cancel()">
      <p>The file{{ madeWhen ? `, saved ${madeWhen},` : '' }} holds:</p>
      <ul v-if="contents.length > 0">
        <li v-for="item in contents" :key="item">{{ item }}</li>
      </ul>
      <p v-else>no progress at all.</p>
      <p><strong>Loading it replaces everything recorded on this device.</strong> Save this device's progress to a file first if you may want it back.</p>
      <template #actions>
        <BaseButton @click="cancel">Keep what is here</BaseButton>
        <BaseButton variant="primary" @click="load">Load the file</BaseButton>
      </template>
    </BaseDialog>
  </section>
</template>

<style scoped>
.transfer {
  display: grid;
  gap: var(--space-4);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-heavy);
}

.transfer-title,
.transfer .prose,
.transfer-note {
  margin: 0;
}

.transfer-title {
  font-size: var(--font-size-xl);
}

.transfer-note {
  justify-self: start;
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  background: var(--highlight);
}
</style>
