<script setup>
// "Understand": a question, the right answer ticked, and the reason why.
const question = 'Which plate comes off the pile first?'
const answers = [
  { text: 'the one you put on last', correct: true },
  { text: 'the one at the bottom', correct: false },
  { text: 'the biggest one', correct: false },
].map((answer, index) => ({ ...answer, y: 52 + index * 34 }))

const reason = 'last on, first off!'

const description =
  `A question card asking: ${question} ` +
  `The three answers are: ${answers.map((answer) => `"${answer.text}"`).join(', ')}. ` +
  `The right one, "${answers.find((answer) => answer.correct).text}", is ticked, and a note explains: ${reason}`
</script>

<template>
  <svg class="figure" viewBox="0 0 320 190" role="img" :aria-label="description">
    <rect class="fig-ink" x="20" y="16" width="292" height="170" />
    <rect class="fig-sheet" x="12" y="8" width="292" height="170" />

    <text class="fig-title" x="28" y="38" font-size="15">{{ question }}</text>

    <g v-for="answer in answers" :key="answer.text">
      <rect :class="answer.correct ? 'fig-done' : 'fig-sheet'" x="28" :y="answer.y" width="260" height="28" />
      <text class="fig-body" x="40" :y="answer.y + 19" font-size="13">{{ answer.text }}</text>
      <path v-if="answer.correct" class="fig-line" :d="`M258 ${answer.y + 14}l7 7 12-14`" />
    </g>

    <text class="fig-note" x="28" y="168" font-size="15">{{ reason }}</text>
  </svg>
</template>
