<script setup>
import { computed, ref } from 'vue'
import AnnotationNote from '@/components/ui/AnnotationNote.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseDialog from '@/components/ui/BaseDialog.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTabs from '@/components/ui/BaseTabs.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { iconNames } from '@/components/ui/icons'
import StyleguideSection from './StyleguideSection.vue'
import StyleguideSpecimen from './StyleguideSpecimen.vue'

// --- Button ---
const pinned = ref(false)

// --- Card ---
const cardTones = ['raised', 'page', 'sunk', 'highlight', 'accent', 'cobalt', 'ink']
const cardShadows = ['none', 'sm', 'md', 'lg', 'accent', 'cobalt']

// --- Tag ---
const tagTones = ['paper', 'ink', 'accent', 'cobalt', 'success', 'warning', 'danger', 'info']

// --- Code block ---
const sampleCode = `// Find the largest number in a list.
function findLargest(numbers) {
  let largest = numbers[0]

  for (const number of numbers) {
    if (number > largest) {
      largest = number
    }
  }

  return largest
}

console.log(\`Largest: \${findLargest([4, 9, 2])}\`) // Largest: 9
`

const sampleSteps = `1. Call the first number "the largest so far".
2. Look at each number in turn.
3. If it is bigger than the largest so far, it becomes the largest so far.
4. When no numbers are left, the largest so far is the answer.
`

// --- Tabs ---
const phases = [
  { id: 'learn', label: 'Learn' },
  { id: 'experiment', label: 'Experiment' },
  { id: 'understand', label: 'Understand' },
]
const phase = ref('learn')

// --- Progress and fields ---
const amount = ref(5)
const total = 12

const values = ref('4, 9, 2')
const valuesError = computed(() =>
  /^\s*-?\d+(\s*,\s*-?\d+)*\s*$/.test(values.value)
    ? ''
    : 'Use whole numbers separated by commas, such as 4, 9, 2.',
)

const speed = ref('normal')
const speeds = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
]

// --- Dialog ---
const dialogOpen = ref(false)
</script>

<template>
  <StyleguideSection id="components" index="06" title="Components">
    <template #intro>
      <p>
        The building blocks every page is assembled from. Each one works with a keyboard, shows
        where focus is, and takes all of its colours, sizes and spacing from the tokens above.
        Everything on this page is live: press, type and tab through it.
      </p>
    </template>

    <StyleguideSpecimen
      title="BaseButton"
      note="Primary for the one main action on a screen, secondary for the rest, ghost for low-key actions. Given a route or an address it becomes a link. Hover lifts it; pressing pushes it flat."
    >
      <div class="stack">
        <div class="cluster">
          <BaseButton variant="primary">Primary</BaseButton>
          <BaseButton>Secondary</BaseButton>
          <BaseButton variant="ghost">Ghost</BaseButton>
          <BaseButton variant="primary">
            <BaseIcon name="play" size="sm" />
            With an icon
          </BaseButton>
        </div>
        <div class="cluster">
          <BaseButton size="sm" variant="primary">Small primary</BaseButton>
          <BaseButton size="sm">Small secondary</BaseButton>
          <BaseButton size="sm" variant="ghost">Small ghost</BaseButton>
        </div>
        <div class="cluster">
          <BaseButton variant="primary" disabled>Disabled</BaseButton>
          <BaseButton disabled>Disabled</BaseButton>
          <BaseButton :to="{ name: 'home' }" disabled>Disabled link</BaseButton>
        </div>
        <div class="cluster">
          <BaseButton :pressed="pinned" @click="pinned = !pinned">
            <BaseIcon name="bookmark" size="sm" />
            {{ pinned ? 'Pinned' : 'Pin this' }}
          </BaseButton>
          <BaseButton :to="{ name: 'home' }">A link to the home page</BaseButton>
          <AnnotationNote arrow="left" tone="cobalt">an on/off button stays pressed in</AnnotationNote>
        </div>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="BaseTag"
      note="A small monospaced label for facts about a thing: its level, its topic, its cost."
    >
      <div class="cluster">
        <BaseTag v-for="tone in tagTones" :key="tone" :tone="tone">{{ tone }}</BaseTag>
        <BaseTag tone="accent" class="tilt-left">O(n)</BaseTag>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="BaseCard"
      note="A bordered sheet with a hard shadow. The optional label is pinned across the top edge. On coloured tones, links and the focus ring switch to colours that stay readable."
    >
      <div class="stack stack-loose">
        <ul class="plain-list grid-auto cards">
          <li v-for="(tone, position) in cardTones" :key="tone">
            <BaseCard :tone="tone" :label="`Fig. 0${position + 1}`">
              <p>
                Tone <code>{{ tone }}</code
                >, with <a href="#components">a link</a>.
              </p>
            </BaseCard>
          </li>
        </ul>
        <ul class="plain-list grid-auto cards">
          <li v-for="shadow in cardShadows" :key="shadow">
            <BaseCard :shadow="shadow">
              <p>
                Shadow <code>{{ shadow }}</code>
              </p>
            </BaseCard>
          </li>
        </ul>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="BaseCallout"
      note="Four kinds of aside. Each has its own colour, its own icon and its own title, so the kind never depends on colour alone."
    >
      <div class="grid-auto callouts">
        <BaseCallout kind="analogy">
          <p>
            An array is a row of numbered lockers. The number on the door is the
            <strong>index</strong>, and whatever is inside is the <strong>value</strong>.
          </p>
        </BaseCallout>
        <BaseCallout kind="note">
          <p>Counting starts at 0. In a list of five items, the last one is at index 4.</p>
        </BaseCallout>
        <BaseCallout kind="warning">
          <p>
            Inserting at the front of an array moves every other item one place along. On a long
            array that is a lot of moving.
          </p>
        </BaseCallout>
        <BaseCallout kind="mistake">
          <p>
            <code>items[items.length]</code> is always <code>undefined</code>. The last item is at
            <code>items.length - 1</code>.
          </p>
        </BaseCallout>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="CodeBlock"
      note="Code with line numbers, light colouring and marked lines. Long lines scroll sideways inside the block. Text in a language it cannot colour is shown plain."
    >
      <div class="grid-auto code-samples">
        <CodeBlock :code="sampleCode" label="find-largest.js" :highlight="[[6, 8]]" />
        <CodeBlock
          :code="sampleSteps"
          language="text"
          label="The same idea in plain steps"
          :highlight="[3]"
        />
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="BaseTabs"
      note="Left and Right arrow keys move between tabs, Home and End jump to the first and last, and Tab moves on into the open panel."
    >
      <BaseTabs v-model="phase" :tabs="phases" label="The three phases of a lesson">
        <template #learn>
          <p>Read the idea in plain words, with an everyday comparison and a picture.</p>
        </template>
        <template #experiment>
          <p>Change the input and watch the real algorithm run, one step at a time.</p>
        </template>
        <template #understand>
          <p>Answer questions and get an explanation for every answer, right or wrong.</p>
        </template>
      </BaseTabs>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="ProgressBar and BaseField"
      note="A progress bar always says its value in words as well as in length. Fields always have a visible label; hints and errors are tied to the field so screen readers read them out. Move the slider to drive the bar."
    >
      <div class="split fields">
        <div class="stack stack-loose">
          <ProgressBar
            label="Example progress"
            :value="amount"
            :max="total"
            :value-text="`${amount} of ${total}`"
          />
          <ProgressBar label="As a percentage" :value="amount" :max="total" tone="success" />
          <ProgressBar label="In cobalt" :value="amount" :max="total" tone="cobalt" />
          <BaseField
            v-model="amount"
            type="range"
            label="Example value"
            :min="0"
            :max="total"
            :step="1"
            hint="Drag, or use the arrow keys."
          />
        </div>
        <div class="stack stack-loose">
          <BaseField
            v-model="values"
            label="Numbers to sort"
            hint="Whole numbers separated by commas."
            :error="valuesError"
          />
          <BaseField v-model="speed" type="select" label="Playback speed" :options="speeds" />
          <BaseField label="A disabled field" model-value="Not available here" disabled />
        </div>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="EmptyState"
      note="What a list or a panel shows while it has nothing in it. It says what will appear there, and it is drawn in outline so it is never mistaken for content. It can carry one link or button that leads somewhere useful."
    >
      <div class="grid-auto empties">
        <EmptyState>
          <p>The lessons you open will be listed here, the most recent first.</p>
        </EmptyState>
        <EmptyState label="No bookmarks">
          <p>A bookmark marks a lesson you want to come back to.</p>
          <template #action>
            <a href="#components">A link that leads somewhere</a>
          </template>
        </EmptyState>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="RevealBox"
      note="Keeps a hint or an answer out of sight until the learner asks for it. It is the browser's own disclosure element, so it opens with a click, with Enter or with Space, and says whether it is open."
    >
      <div class="stack">
        <RevealBox summary="Show a hint">
          <p>What do you need to remember as you go through the list?</p>
        </RevealBox>
        <RevealBox summary="Show the answer">
          <p>Remember the largest number seen so far, and replace it whenever a bigger one appears.</p>
        </RevealBox>
      </div>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="BaseDialog"
      note="For decisions that should not be missed. It holds keyboard focus while open, closes on Escape, the close button or a click outside, and returns focus to the button that opened it."
    >
      <BaseButton variant="primary" @click="dialogOpen = true">Open the dialog</BaseButton>
      <BaseDialog v-model:open="dialogOpen" title="This is a dialog">
        <p>
          While it is open, the rest of the page cannot be reached. Press <kbd>Esc</kbd>, use the
          close button, or click outside the box to dismiss it.
        </p>
        <template #actions>
          <BaseButton @click="dialogOpen = false">Cancel</BaseButton>
          <BaseButton variant="primary" @click="dialogOpen = false">Got it</BaseButton>
        </template>
      </BaseDialog>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="BaseIcon"
      note="Drawn for this project on one grid, with square ends to match the borders. An icon beside text is decoration; an icon on its own needs a label."
    >
      <ul class="plain-list icons">
        <li v-for="name in iconNames" :key="name" class="icon-cell">
          <BaseIcon :name="name" size="lg" />
          <span class="label">{{ name }}</span>
        </li>
      </ul>
    </StyleguideSpecimen>

    <StyleguideSpecimen
      title="AnnotationNote"
      note="A handwritten note with a hand-drawn arrow, for pointing at part of a diagram. The arrow can point left, right, up or down, or be left out."
    >
      <div class="cluster notes">
        <AnnotationNote arrow="left">points left</AnnotationNote>
        <AnnotationNote arrow="right" tone="accent" tilt="right">points right</AnnotationNote>
        <AnnotationNote arrow="up" tone="cobalt">points up</AnnotationNote>
        <AnnotationNote arrow="down" tilt="right">points down</AnnotationNote>
        <AnnotationNote arrow="none" tone="accent" tilt="none">no arrow</AnnotationNote>
      </div>
    </StyleguideSpecimen>
  </StyleguideSection>
</template>

<style scoped>
.plain-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.plain-list > li {
  margin: 0;
}

.cards {
  --grid-min: 13rem;
  --grid-gap: var(--space-6);
}

.callouts {
  --grid-min: 20rem;
  --grid-gap: var(--space-5);

  align-items: start;
}

.empties {
  --grid-min: 18rem;

  align-items: start;
}

.code-samples {
  --grid-min: 30rem;
  --grid-gap: var(--space-6);

  align-items: start;
}

/* Grid children default to the width of their content; code must scroll instead. */
.code-samples > * {
  min-inline-size: 0;
}

.fields {
  --split-gap: var(--space-7);

  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

@media (max-width: 52rem) {
  .fields {
    grid-template-columns: minmax(0, 1fr);
  }
}

.icons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
  gap: var(--space-3);
}

.icon-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-2);
  border: var(--border-light);
  background: var(--surface-raised);
  text-align: center;
}

.icon-cell .label {
  overflow-wrap: anywhere;
}

.notes {
  --cluster-gap: var(--space-7);

  align-items: flex-start;
}
</style>
