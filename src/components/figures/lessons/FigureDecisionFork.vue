<script setup>
// A condition as a fork in a path: one question, two branches, one way on.
const start = 'age is 11'
const question = 'age >= 13 ?'
const branches = [
  { answer: 'true', text: 'You can join.', y: 20, taken: false },
  { answer: 'false', text: 'Sorry, too young.', y: 118, taken: true },
]
const after = 'carry on'

const taken = branches.find((branch) => branch.taken)

const description =
  `A path that forks. It starts at a box reading “${start}” and reaches a diamond asking the question “${question}”. ` +
  branches.map((branch) => `The branch marked ${branch.answer} leads to a box reading “${branch.text}”`).join('. ') +
  `. Because age is 11, the ${taken.answer} branch is the one taken, and it is highlighted. ` +
  `Both branches then join again at a box reading “${after}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <!-- Start -->
    <rect class="fig-ink" x="14" y="78" width="96" height="40" />
    <rect class="fig-sheet" x="8" y="72" width="96" height="40" />
    <text x="56" y="97" font-size="13" text-anchor="middle">{{ start }}</text>
    <path class="fig-line" d="M108 92h24" />

    <!-- The question -->
    <path class="fig-found" d="M136 92 L204 46 L272 92 L204 138 Z" />
    <text x="204" y="97" font-size="13" text-anchor="middle">{{ question }}</text>

    <!-- The two branches -->
    <path class="fig-line" d="M240 68 L300 40 M288 36l12 4-6 11" />
    <path class="fig-line" d="M240 116 L300 142 M294 131l6 11-12 4" />

    <g v-for="branch in branches" :key="branch.answer">
      <text x="236" :y="branch.taken ? 152 : 40" font-size="12">{{ branch.answer }}</text>
      <rect class="fig-ink" x="310" :y="branch.y + 6" width="132" height="44" />
      <rect :class="branch.taken ? 'fig-active' : 'fig-sheet'" x="304" :y="branch.y" width="132" height="44" />
      <text class="fig-body" x="370" :y="branch.y + 27" font-size="13" text-anchor="middle">{{ branch.text }}</text>
    </g>

    <!-- The branches join again -->
    <path class="fig-line" d="M440 42 L470 78 M440 140 L470 106" />
    <rect class="fig-dark" x="452" y="74" width="62" height="36" />
    <text class="fig-on-dark" x="483" y="97" font-size="11" text-anchor="middle">{{ after }}</text>
  </svg>
</template>
