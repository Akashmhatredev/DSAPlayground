<script setup>
// A question's model answer, part by part, in the order an interviewer would
// want to hear it. Each part stays hidden until the learner asks for it, and
// only the next one can be asked for: the point is to try each step before
// reading it. `open` shows every part at once (after a mock interview).
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import RichText from '@/components/lesson/RichText.vue'
import ListenButton from '@/components/readAloud/ListenButton.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { pickCode } from '@/content/schema'

const props = defineProps({
  /** An interview question in the lesson format. */
  question: { type: Object, required: true },
  /** Show every part at once. */
  open: { type: Boolean, default: false },
  /** The level of the part headings. */
  level: { type: Number, default: 3 },
})

/** The parts this question has, in order. Parts a question does not have are left out. */
const parts = computed(() => {
  const question = props.question
  const list = [
    { id: 'expects', title: 'What the interviewer is looking for' },
    { id: 'approach', title: 'How to approach it' },
    { id: 'steps', title: 'The solution, step by step' },
    { id: 'why', title: 'Why it works' },
  ]
  if (question.complexity) {
    list.push({ id: 'time', title: 'Time complexity' }, { id: 'space', title: 'Space complexity' })
  }
  if (question.alternatives.length > 0) list.push({ id: 'alternatives', title: 'Other approaches' })
  list.push({ id: 'followUps', title: 'Follow-up questions' })
  return list
})

const revealed = ref(0)
const shownCount = computed(() => (props.open ? parts.value.length : revealed.value))
const next = computed(() => parts.value[shownCount.value] ?? null)
const partList = useTemplateRef('partList')

/** Shows the next part, or all of them, and puts the keyboard on the first part just shown. */
async function show(all = false) {
  const first = revealed.value
  revealed.value = all ? parts.value.length : revealed.value + 1
  await nextTick()
  partList.value?.querySelectorAll('.part-title')[first]?.focus()
}

const heading = computed(() => `h${Math.min(6, props.level)}`)
</script>

<template>
  <div class="model">
    <ol ref="partList" class="parts">
      <li v-for="part in parts.slice(0, shownCount)" :key="part.id" class="part" data-read-target>
        <component :is="heading" class="part-title" tabindex="-1">{{ part.title }}</component>
        <ListenButton class="part-listen" :label="`Read “${part.title}” aloud`" />

        <p v-if="part.id === 'expects'"><RichText :text="question.expects" /></p>
        <p v-else-if="part.id === 'approach'"><RichText :text="question.approach" /></p>
        <template v-else-if="part.id === 'steps'">
          <ol class="part-list">
            <li v-for="(step, index) in question.steps" :key="index"><RichText :text="step" /></li>
          </ol>
          <CodeBlock v-if="question.code" :code="pickCode(question.code)" label="Model answer" />
        </template>
        <p v-else-if="part.id === 'why'"><RichText :text="question.why" /></p>
        <p v-else-if="part.id === 'time'"><RichText :text="question.complexity.time" /></p>
        <p v-else-if="part.id === 'space'"><RichText :text="question.complexity.space" /></p>
        <ul v-else-if="part.id === 'alternatives'" class="part-list">
          <li v-for="(alternative, index) in question.alternatives" :key="index"><RichText :text="alternative" /></li>
        </ul>
        <ul v-else-if="part.id === 'followUps'" class="part-list">
          <li v-for="(followUp, index) in question.followUps" :key="index"><RichText :text="followUp" /></li>
        </ul>
      </li>
    </ol>

    <p v-if="shownCount === 0" class="model-none">
      The answer comes in {{ parts.length }} parts. Try each step yourself before you open it.
    </p>

    <div v-if="next" class="cluster model-actions">
      <BaseButton variant="primary" size="sm" @click="show()">
        <BaseIcon name="plus" size="sm" />
        Show {{ shownCount === 0 ? 'the first part' : 'the next part' }}: {{ next.title.toLowerCase() }}
      </BaseButton>
      <BaseButton variant="ghost" size="sm" @click="show(true)">Show the rest at once</BaseButton>
    </div>
    <p v-else class="model-done mono">That is the whole answer.</p>
  </div>
</template>

<style scoped>
.model {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.parts {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.part {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-2);
  padding-inline-start: var(--space-4);
  border-inline-start: var(--border-heavy);
}

.part-listen {
  justify-self: start;
}

.part p {
  margin: 0;
}

.part-title {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
}

.part-list {
  margin: 0;
}

.part-list li + li {
  margin-block-start: var(--space-2);
}

.model-none,
.model-done {
  margin: 0;
  color: var(--text-soft);
}

.model-done {
  font-size: var(--font-size-sm);
}
</style>
