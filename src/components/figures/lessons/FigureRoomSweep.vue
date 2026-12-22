<script setup>
// The four meetings of the line sweep lesson as bars on a timeline, with the
// sweep line between times 3 and 4. It crosses three bars: three rooms in use.
// Under the timeline, each start is +1 and each end −1.
const meetings = [
  [1, 4],
  [2, 5],
  [3, 8],
  [7, 9],
]
const sweep = 3.5
const x = (time) => 60 + time * 42
const laneY = (lane) => 34 + lane * 44
const ticks = Array.from({ length: 11 }, (unused, time) => time)
const crossed = (meeting) => meeting[0] < sweep && sweep < meeting[1]
const points = meetings
  .flatMap(([start, end]) => [
    { time: start, text: '+1' },
    { time: end, text: '−1' },
  ])
  .sort((a, b) => a.time - b.time)
const name = ([start, end]) => `${start}-${end}`
const labels = {
  sweep: 'sweep line: 3 rooms in use',
  most: 'most at once: 3',
}

const description =
  `Four meetings drawn as bars on a timeline marked ${ticks.slice(0, -1).join(', ')} and ${ticks.at(-1)}: ${meetings.map(name).join(', ')}, each on its own lane. ` +
  `An upright sweep line stands between 3 and 4, labelled “${labels.sweep}”; the three bars it crosses, ${meetings.filter(crossed).map(name).join(', ')}, are shaded. ` +
  `Under the timeline, each start is marked +1 and each end −1: +1 at 1, 2, 3 and 7, −1 at 4, 5, 8 and 9. ` +
  `At the bottom: ${labels.most}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="(meeting, lane) in meetings" :key="name(meeting)">
      <rect :class="crossed(meeting) ? 'fig-active' : 'fig-sheet'" :x="x(meeting[0])" :y="laneY(lane)" :width="x(meeting[1]) - x(meeting[0])" height="28" />
      <text class="fig-title" :x="x(meeting[0]) - 8" :y="laneY(lane) + 20" font-size="15" text-anchor="end">{{ name(meeting) }}</text>
    </g>

    <line class="fig-line-thin" x1="60" y1="214" :x2="x(10)" y2="214" />
    <g v-for="time in ticks" :key="`t${time}`">
      <line class="fig-line-thin" :x1="x(time)" y1="208" :x2="x(time)" y2="220" />
      <text class="fig-soft" :x="x(time)" y="236" font-size="12" text-anchor="middle">{{ time }}</text>
    </g>
    <text v-for="(point, index) in points" :key="`p${index}`" class="fig-body" :x="x(point.time)" y="258" font-size="13" text-anchor="middle">{{ point.text }}</text>

    <path class="fig-pen" :d="`M${x(sweep)} 24 V222`" />
    <text class="fig-note" :x="x(sweep) + 8" y="18" font-size="15">{{ labels.sweep }}</text>

    <text class="fig-title" x="260" y="290" font-size="17" text-anchor="middle">{{ labels.most }}</text>
  </svg>
</template>
