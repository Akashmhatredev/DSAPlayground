<script setup>
// Inserting the card 4 into the sorted hand 2, 7, 9: two shifts right, then the card into the gap.
const hand = [2, 7, 9]
const card = 4
const after = [2, 4, 7, 9]
const x = (position) => 60 + position * 92
const labels = { card: `card: ${card}`, before: 'before', after: 'after', shift: 'bigger: shift right', stop: 'not bigger: stop', gap: 'the gap' }

const description =
  `A sorted hand of cards, ${hand.join(', ')}, at positions 0 to 2, marked “${labels.before}”. The ${labels.card} is held above, beside position 3. ` +
  `Arrows show ${hand[2]} and ${hand[1]}, each marked “${labels.shift}”, moving one place right; ${hand[0]} is marked “${labels.stop}”. ` +
  `Below, marked “${labels.after}”: ${after.join(', ')}, with ${card} in “${labels.gap}” at position 1.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 330" role="img" :aria-label="description">
    <text class="fig-body" x="12" y="30" font-size="14">{{ labels.before }}</text>
    <g v-for="(value, position) in hand" :key="position">
      <rect :class="position === 0 ? 'fig-found' : 'fig-sheet'" :x="x(position)" y="64" width="64" height="88" rx="6" />
      <text class="fig-title" :x="x(position) + 32" y="118" font-size="28" text-anchor="middle">{{ value }}</text>
    </g>

    <!-- The card held above, beside the hand -->
    <rect class="fig-active" :x="x(3)" y="20" width="64" height="88" rx="6" transform="rotate(8 368 64)" />
    <text class="fig-title" :x="x(3) + 32" y="74" font-size="28" text-anchor="middle" transform="rotate(8 368 64)">{{ card }}</text>
    <text class="fig-note" :x="x(3) + 32" y="134" font-size="15" text-anchor="middle">{{ labels.card }}</text>

    <!-- Shifts -->
    <path class="fig-pen" :d="`M${x(2) + 40} 164 q 46 22 92 0`" />
    <path class="fig-pen" :d="`M${x(1) + 40} 164 q 46 22 92 0`" />
    <text class="fig-note" :x="x(1) + 92" y="200" font-size="15" text-anchor="middle">{{ labels.shift }}</text>
    <text class="fig-soft" :x="x(0) + 32" y="176" font-size="13" text-anchor="middle">{{ labels.stop }}</text>

    <text class="fig-body" x="12" y="234" font-size="14">{{ labels.after }}</text>
    <g v-for="(value, position) in after" :key="`a${position}`">
      <rect :class="value === card ? 'fig-active' : 'fig-sheet'" :x="x(position)" y="222" width="64" height="88" rx="6" />
      <text class="fig-title" :x="x(position) + 32" y="276" font-size="28" text-anchor="middle">{{ value }}</text>
    </g>
    <text class="fig-note" :x="x(1) + 32" y="326" font-size="14" text-anchor="middle">{{ labels.gap }}</text>
  </svg>
</template>
