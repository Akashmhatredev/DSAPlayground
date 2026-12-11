<script setup>
// "Learn": the everyday picture first, then the code it stands for.
const values = [7, 3, 9]
const lockers = values.map((value, index) => ({ value, index, x: 20 + index * 46 }))

// "7, 3, 9" becomes "7, 3 and 9".
const spoken = (items) => `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const description =
  `Three lockers numbered ${spoken(lockers.map((locker) => locker.index))}, holding ${spoken(values)}. ` +
  `Next to them is an equals sign and the same list written as code: [${values.join(', ')}]. ` +
  'Notes read: first the picture, then the code.'
</script>

<template>
  <svg class="figure" viewBox="0 0 320 156" role="img" :aria-label="description">
    <text class="fig-note" x="20" y="34" font-size="16">first the picture…</text>

    <g v-for="locker in lockers" :key="locker.index">
      <rect class="fig-sheet" :x="locker.x" y="52" width="40" height="56" />
      <text :x="locker.x + 20" y="90" font-size="22" text-anchor="middle">{{ locker.value }}</text>
      <text class="fig-soft" :x="locker.x + 20" y="128" font-size="13" text-anchor="middle">
        {{ locker.index }}
      </text>
    </g>

    <!-- An equals sign between the picture and the code. -->
    <path class="fig-line" d="M168 74h20M168 86h20" />

    <rect class="fig-dark" x="204" y="58" width="100" height="44" />
    <text class="fig-on-dark" x="254" y="86" font-size="17" text-anchor="middle">[{{ values.join(', ') }}]</text>

    <text class="fig-note" x="304" y="134" font-size="16" text-anchor="end">…then the code</text>
  </svg>
</template>
