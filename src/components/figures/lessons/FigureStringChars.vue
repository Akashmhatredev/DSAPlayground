<script setup>
// The string 'cat' cannot change: a new string 'bat' is made beside it.
const old = 'cat'
const made = 'bat'
const x = (position, offset) => offset + position * 56
const labels = { old: "word = 'cat'", made: "changed = 'bat'", kept: 'still the same', fresh: 'a new string', glued: 'cannot change' }

const description =
  `Two strings drawn as rows of character boxes with indexes 0, 1 and 2. On the left, “${labels.old}”: the characters c, a and t, marked “${labels.glued}” and “${labels.kept}”. ` +
  `On the right, “${labels.made}”: the characters b, a and t, marked “${labels.fresh}”. The first box of the new string is highlighted, because it is the changed letter.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 200" role="img" :aria-label="description">
    <g v-for="(text, side) in [old, made]" :key="side">
      <text class="fig-title" :x="side === 0 ? 24 : 300" y="34" font-size="16">{{ side === 0 ? labels.old : labels.made }}</text>
      <g v-for="(char, position) in [...text]" :key="position">
        <rect
          :class="side === 1 && position === 0 ? 'fig-found' : side === 1 ? 'fig-done' : 'fig-sheet'"
          :x="x(position, side === 0 ? 24 : 300)"
          y="54"
          width="48"
          height="56"
        />
        <text class="fig-title" :x="x(position, side === 0 ? 24 : 300) + 24" y="90" font-size="24" text-anchor="middle">{{ char }}</text>
        <text class="fig-soft" :x="x(position, side === 0 ? 24 : 300) + 24" y="128" font-size="12" text-anchor="middle">{{ position }}</text>
      </g>
    </g>
    <!-- A padlock line under the old string -->
    <path class="fig-line-thin" d="M24 140 h160" />
    <text class="fig-body" x="24" y="162" font-size="13">{{ labels.glued }}</text>
    <text class="fig-body" x="24" y="184" font-size="13">{{ labels.kept }}</text>
    <path class="fig-pen" d="M210 82 h70 m0 0 l-9 -6 m9 6 l-9 6" />
    <text class="fig-note" x="300" y="162" font-size="15">{{ labels.fresh }}</text>
  </svg>
</template>
