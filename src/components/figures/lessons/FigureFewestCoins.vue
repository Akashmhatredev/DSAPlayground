<script setup>
// The row fewest for coins 1, 3 and 4 up to 6, and the three coins amount 6
// tries: each leaves a smaller amount whose answer is already in the row.
const fewest = [0, 1, 2, 1, 1, 2, 2]
const x = (amount) => 100 + amount * 76
const centre = (amount) => x(amount) + 35
const notes = ['6 − 4 leaves 2: 2 + 1 = 3 coins', '6 − 3 leaves 3: 1 + 1 = 2 coins, the fewest', '6 − 1 leaves 5: 2 + 1 = 3 coins']

const description =
  'The row fewest for coins 1, 3 and 4, one place for each amount from 0 to 6, holding 0, 1, 2, 1, 1, 2 and 2. ' +
  'Amount 6 is shaded as the one being filled, and amount 3 is shaded as the winner. ' +
  'Three arrows lead into amount 6: from amount 5, marked coin 1; from amount 3, marked coin 3; and from amount 2, marked coin 4. ' +
  'Notes at the top say: 6 − 4 leaves 2: 2 + 1 = 3 coins; 6 − 3 leaves 3: 1 + 1 = 2 coins, the fewest; 6 − 1 leaves 5: 2 + 1 = 3 coins. ' +
  'Notes at the bottom say: largest first: 4 + 1 + 1, three coins; walk back: 3 + 3, two coins.'
</script>

<template>
  <svg class="figure" viewBox="0 0 640 370" role="img" :aria-label="description">
    <text v-for="(note, index) in notes" :key="note" class="fig-body" x="20" :y="36 + index * 24" font-size="15">{{ note }}</text>

    <path class="fig-pen" :d="`M${centre(2)} 226 C ${centre(2) + 13} 60, ${centre(6) - 6} 60, ${centre(6) + 6} 226`" />
    <path class="fig-pen" :d="`M${centre(6) + 6} 226 l-6 -9 m6 9 l4 -10`" />
    <text class="fig-note" :x="(centre(2) + centre(6)) / 2" y="94" font-size="15" text-anchor="middle">coin 4</text>

    <path class="fig-pen" :d="`M${centre(3)} 226 C ${centre(3) + 12} 120, ${centre(6) - 12} 120, ${centre(6)} 226`" />
    <path class="fig-pen" :d="`M${centre(6)} 226 l-6 -9 m6 9 l5 -9`" />
    <text class="fig-note" :x="(centre(3) + centre(6)) / 2" y="140" font-size="15" text-anchor="middle">coin 3</text>

    <path class="fig-pen" :d="`M${centre(5)} 226 C ${centre(5) + 10} 196, ${centre(6) - 16} 196, ${centre(6) - 6} 226`" />
    <path class="fig-pen" :d="`M${centre(6) - 6} 226 l-8 -6 m8 6 l1 -10`" />
    <text class="fig-note" :x="(centre(5) + centre(6)) / 2 - 4" y="194" font-size="15" text-anchor="middle">coin 1</text>

    <text class="fig-body" x="10" y="258" font-size="15">fewest</text>
    <text class="fig-body" x="10" y="294" font-size="15">amount</text>
    <g v-for="(count, amount) in fewest" :key="amount">
      <rect :class="amount === 6 ? 'fig-active' : amount === 3 ? 'fig-found' : 'fig-sheet'" :x="x(amount)" y="230" width="70" height="44" />
      <text :x="centre(amount)" y="259" font-size="18" text-anchor="middle">{{ count }}</text>
      <text class="fig-soft" :x="centre(amount)" y="294" font-size="14" text-anchor="middle">{{ amount }}</text>
    </g>

    <text class="fig-body" x="20" y="334" font-size="15">largest first: 4 + 1 + 1, three coins</text>
    <text class="fig-body" x="20" y="358" font-size="15">walk back: 3 + 3, two coins</text>
  </svg>
</template>
