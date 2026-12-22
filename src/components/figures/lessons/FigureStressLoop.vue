<script setup>
// One round of a stress test: a small random input goes to the fast solution
// and to brute force. The same answer sends the loop round for the next input;
// a different one stops it and prints the input. Shown at seed 7, test 5.
const description =
  'One round of a stress test, as boxes and arrows, at seed 7, test 5. On the left, a small random input: the single number -5. ' +
  'Arrows take it to two boxes: the fast solution, which says 0, and brute force, which says -5. ' +
  'Both arrows lead on to a box that asks: same answer? An arrow marked yes curves back to the left: make the next input and test again. ' +
  'An arrow marked no leads down to a shaded box: print it and stop, because the two disagree.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 320" role="img" :aria-label="description">
    <rect class="fig-sheet" x="20" y="120" width="150" height="64" />
    <text class="fig-body" x="95" y="145" font-size="14" text-anchor="middle">small random input</text>
    <text class="fig-title" x="95" y="172" font-size="20" text-anchor="middle">-5</text>
    <text class="fig-note" x="95" y="212" font-size="15" text-anchor="middle">seed 7, test 5</text>

    <rect class="fig-sheet" x="215" y="44" width="150" height="58" />
    <text class="fig-title" x="290" y="68" font-size="16" text-anchor="middle">fast</text>
    <text class="fig-body" x="290" y="90" font-size="14" text-anchor="middle">says 0</text>

    <rect class="fig-sheet" x="215" y="202" width="150" height="58" />
    <text class="fig-title" x="290" y="226" font-size="16" text-anchor="middle">brute force</text>
    <text class="fig-body" x="290" y="248" font-size="14" text-anchor="middle">says -5</text>

    <rect class="fig-sunk" x="410" y="118" width="130" height="68" />
    <text class="fig-title" x="475" y="146" font-size="16" text-anchor="middle">same</text>
    <text class="fig-title" x="475" y="168" font-size="16" text-anchor="middle">answer?</text>

    <rect class="fig-active" x="400" y="254" width="150" height="50" />
    <text class="fig-title" x="475" y="284" font-size="15" text-anchor="middle">print it and stop</text>

    <path class="fig-pen" d="M170 152 H192 V73 H213" />
    <path class="fig-pen" d="M205 66 l9 7 l-9 7" />
    <path class="fig-pen" d="M192 152 V231 H213" />
    <path class="fig-pen" d="M205 224 l9 7 l-9 7" />
    <path class="fig-pen" d="M365 73 H388 V140 H408" />
    <path class="fig-pen" d="M400 133 l9 7 l-9 7" />
    <path class="fig-pen" d="M365 231 H388 V164 H408" />
    <path class="fig-pen" d="M400 157 l9 7 l-9 7" />

    <path class="fig-pen" d="M475 118 V24 H95 V118" />
    <path class="fig-pen" d="M88 110 l7 9 l7 -9" />
    <text class="fig-note" x="285" y="17" font-size="15" text-anchor="middle">yes: make the next input</text>

    <path class="fig-pen" d="M475 186 V252" />
    <path class="fig-pen" d="M468 244 l7 9 l7 -9" />
    <text class="fig-note" x="486" y="226" font-size="15">no</text>
  </svg>
</template>
