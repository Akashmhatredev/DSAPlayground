<script setup>
// The picture the whole product starts from: a list of values drawn as a row
// of numbered lockers, with a marker showing which one is being looked at.
const values = [7, 3, 9, 4, 1]
const current = 2

const lockers = values.map((value, index) => ({ value, index, x: 36 + index * 96 }))

const description =
  `A row of five lockers numbered 0 to 4, holding the values ${values.slice(0, -1).join(', ')} and ${values.at(-1)}. ` +
  `A marker with the note "looking here now" points at locker number ${current}, which holds ${values[current]}. ` +
  'Two more handwritten notes say that what is inside a locker is its value, and that the number on the door is its index.'
</script>

<template>
  <svg class="figure figure-lockers" viewBox="0 0 560 330" role="img" :aria-label="description">
    <!-- The hard shadow under the whole row. -->
    <rect class="fig-ink" x="46" y="106" width="472" height="128" />

    <g v-for="locker in lockers" :key="locker.index" class="locker">
      <rect
        :class="locker.index === current ? 'fig-active' : 'fig-sheet'"
        :x="locker.x"
        y="96"
        width="88"
        height="128"
      />
      <!-- Vent slots and a handle, so it reads as a locker door. -->
      <path
        class="fig-line-thin"
        :d="`M${locker.x + 28} 112h32M${locker.x + 28} 120h32M${locker.x + 28} 128h32`"
      />
      <rect class="fig-ink" :x="locker.x + 72" y="154" width="6" height="20" />
      <text :x="locker.x + 44" y="190" font-size="44" text-anchor="middle">{{ locker.value }}</text>
      <text :x="locker.x + 44" y="262" font-size="22" text-anchor="middle">{{ locker.index }}</text>
    </g>

    <!-- The marker over the locker being looked at. -->
    <polygon class="fig-ink marker" points="256,62 288,62 272,86" />

    <text class="fig-note" x="306" y="54" font-size="21">looking here now</text>
    <path class="fig-pen" d="M300 48C294 46 290 50 288 56" />

    <text class="fig-note" x="36" y="40" font-size="21">inside: the value</text>
    <path class="fig-pen" d="M112 52C106 68 94 78 84 90M84 90 83 77M84 90 96 84" />

    <text class="fig-note" x="304" y="314" font-size="21">on the door: the index</text>
    <path class="fig-pen" d="M298 308C286 306 278 296 275 282M275 282 267 291M275 282 285 290" />
  </svg>
</template>

<style scoped>
/* The marker drops into place in a few quick steps when the page opens. */
.marker {
  animation: drop var(--duration-slow) var(--ease-step) both;
  animation-delay: var(--duration-slow);
}

@keyframes drop {
  from {
    translate: 0 calc(-1 * var(--space-6));
    opacity: 0;
  }
}
</style>
