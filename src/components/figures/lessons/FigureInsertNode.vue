<script setup>
// Inserting 5 at position 2 of the list 4, 9, 2: the new node is pointed at 2
// first (change 1), then the node before the position is pointed at it (change 2).
const values = [4, 9, 2]
const left = 20
const gap = 130
const top = 58
const valueWidth = 52
const pointerWidth = 36
const height = 48
const x = (index) => left + index * gap
const middle = top + height / 2
const nullX = x(values.length)
const newX = 238
const newTop = 162

const description =
  'Inserting 5 at position 2 of a linked list holding 4, 9 and 2. ' +
  'The top row is the list: head points at the node holding 4, which points at 9, which points at 2, which points at null. The node holding 9 is labelled “before”. ' +
  'Below the row, between 9 and 2, is a new node holding 5. ' +
  'An arrow marked 1 leads from the new node up to the node holding 2: the first change, node.next = before.next. ' +
  'An arrow marked 2 leads from the pointer of the node holding 9 down to the new node: the second change, before.next = node. ' +
  'The old arrow from 9 to 2 is crossed out. The list now reads 4, 9, 5, 2, and no node has moved.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 276" role="img" :aria-label="description">
    <text class="fig-note" :x="x(0) + valueWidth / 2" y="24" font-size="15" text-anchor="middle">head</text>
    <text class="fig-note" :x="x(1) + valueWidth / 2" y="24" font-size="15" text-anchor="middle">before</text>
    <path class="fig-pen" :d="`M${x(0) + valueWidth / 2} 31 v20 M${x(0) + valueWidth / 2 - 6} 45 l6 7 l6 -7`" />
    <path class="fig-pen" :d="`M${x(1) + valueWidth / 2} 31 v20 M${x(1) + valueWidth / 2 - 6} 45 l6 7 l6 -7`" />

    <g v-for="(value, index) in values" :key="index">
      <rect :class="index === 1 ? 'fig-active' : 'fig-sheet'" :x="x(index)" :y="top" :width="valueWidth" :height="height" />
      <rect class="fig-sunk" :x="x(index) + valueWidth" :y="top" :width="pointerWidth" :height="height" />
      <text class="fig-title" :x="x(index) + valueWidth / 2" :y="top + 32" font-size="21" text-anchor="middle">{{ value }}</text>
      <circle class="fig-ink" :cx="x(index) + valueWidth + pointerWidth / 2" :cy="middle" r="5" />
    </g>

    <!-- 4 to 9, and 2 to null, are unchanged. -->
    <line class="fig-line-thin" :x1="x(0) + valueWidth + pointerWidth / 2" :y1="middle" :x2="x(1) - 4" :y2="middle" />
    <path class="fig-line-thin" :d="`M${x(1) - 13} ${middle - 7} l9 7 l-9 7`" />
    <line class="fig-line-thin" :x1="x(2) + valueWidth + pointerWidth / 2" :y1="middle" :x2="nullX - 4" :y2="middle" />
    <path class="fig-line-thin" :d="`M${nullX - 13} ${middle - 7} l9 7 l-9 7`" />
    <rect class="fig-dark" :x="nullX" :y="top + 5" width="50" :height="height - 10" />
    <text class="fig-on-dark" :x="nullX + 25" :y="top + 30" font-size="14" text-anchor="middle">null</text>

    <!-- The old arrow from 9 to 2, crossed out. -->
    <line class="fig-line-thin" :x1="x(1) + valueWidth + pointerWidth / 2" :y1="middle" :x2="x(2) - 4" :y2="middle" />
    <path class="fig-pen" :d="`M${x(2) - 30} ${middle - 12} l16 24 M${x(2) - 14} ${middle - 12} l-16 24`" />

    <!-- The new node, below the row. -->
    <rect class="fig-found" :x="newX" :y="newTop" :width="valueWidth" :height="height" />
    <rect class="fig-sunk" :x="newX + valueWidth" :y="newTop" :width="pointerWidth" :height="height" />
    <text class="fig-title" :x="newX + valueWidth / 2" :y="newTop + 32" font-size="21" text-anchor="middle">5</text>
    <circle class="fig-ink" :cx="newX + valueWidth + pointerWidth / 2" :cy="newTop + height / 2" r="5" />

    <!-- Change 1: the new node points at 2. -->
    <path class="fig-pen" :d="`M${newX + valueWidth + pointerWidth / 2} ${newTop + height / 2} C 330 150, 300 130, 296 ${top + height + 6}`" />
    <path class="fig-pen" :d="`M289 ${top + height + 15} l7 -9 l6 10`" />
    <circle class="fig-sheet" cx="336" cy="140" r="12" />
    <text x="336" y="145" font-size="13" text-anchor="middle">1</text>

    <!-- Change 2: 9 points at the new node. -->
    <path class="fig-pen" :d="`M${x(1) + valueWidth + pointerWidth / 2} ${middle + 6} C 200 140, 215 170, ${newX - 4} ${newTop + height / 2}`" />
    <path class="fig-pen" :d="`M${newX - 14} ${newTop + height / 2 - 8} l10 8 l-11 6`" />
    <circle class="fig-sheet" cx="190" cy="140" r="12" />
    <text x="190" y="145" font-size="13" text-anchor="middle">2</text>

    <text class="fig-body" x="20" y="246" font-size="14">1  node.next = before.next</text>
    <text class="fig-body" x="20" y="266" font-size="14">2  before.next = node</text>
  </svg>
</template>
