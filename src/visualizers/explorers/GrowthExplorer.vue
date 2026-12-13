<script setup>
import { computed, ref, useId, watch } from 'vue'
import LineChart from '@/components/charts/LineChart.vue'
import BaseField from '@/components/ui/BaseField.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { GROWTH_RATES } from '@/utils/growth'
import { listInWords } from '@/utils/words'
import { SIZE_MAX, SIZE_MIN, describeGrowth, growthChart } from './growthModel'

// The growth explorer: the common growth rates on one chart, for an input
// size the learner chooses. The step counts are worked out from each rate's
// formula. The times beside them are an illustration and say so.
const props = defineProps({
  /** What this explorer shows, in a few words. */
  title: { type: String, required: true },
  /** { size, curves, scale }: see growthModel.js. */
  settings: { type: Object, required: true },
  /** Whether the curves and the scale can be changed. The size always can. */
  editable: { type: Boolean, default: false },
})

const emit = defineEmits([
  /** The learner has changed something and seen the result. */
  'finished',
])

const size = ref(props.settings.size)
const curves = ref([...props.settings.curves])
const scale = ref(props.settings.scale)

watch(
  () => props.settings,
  (settings) => {
    size.value = settings.size
    curves.value = [...settings.curves]
    scale.value = settings.scale
  },
)

let tried = false
function changed() {
  if (tried) return
  tried = true
  emit('finished')
}

function setSize(value) {
  const whole = Math.round(Number(value))
  if (!Number.isFinite(whole)) return
  size.value = Math.min(SIZE_MAX, Math.max(SIZE_MIN, whole))
  changed()
}

// At least one curve stays on: an empty chart teaches nothing. The switch of
// the only curve left is turned off, so that it cannot show as unticked
// while its curve is still drawn.
const isLast = (id) => curves.value.length === 1 && curves.value[0] === id

function toggle(id) {
  if (isLast(id)) return
  curves.value = curves.value.includes(id) ? curves.value.filter((curve) => curve !== id) : [...curves.value, id]
  changed()
}

function setScale(value) {
  scale.value = value
  changed()
}

const current = computed(() => ({ size: size.value, curves: curves.value, scale: scale.value }))
const chart = computed(() => growthChart(current.value))
const description = computed(() => describeGrowth(current.value, chart.value))
const group = useId()

const cutNote = computed(() => {
  const { cut, top } = chart.value
  if (cut.length === 0) return ''
  const names = listInWords(cut.map((entry) => entry.formula))
  const first = cut[0]
  return (
    `${names} ${cut.length === 1 ? 'leaves' : 'leave'} the top of this chart, marked with ▲. The chart is ${top.toLocaleString('en-US')} steps tall, ` +
    `and at ${size.value} items ${first.formula} is already ${first.steps}. Switch to the tenfold scale to see ${cut.length === 1 ? 'it' : 'them'} whole.`
  )
})
</script>

<template>
  <section class="explorer" role="group" :aria-label="title">
    <h3 class="explorer-title">{{ title }}</h3>

    <div class="explorer-controls">
      <BaseField
        class="explorer-size"
        type="range"
        label="Input size (n)"
        :min="SIZE_MIN"
        :max="SIZE_MAX"
        :step="1"
        :model-value="size"
        hint="The number of items the method is given."
        @update:model-value="setSize"
      />

      <fieldset v-if="editable" class="explorer-set">
        <legend class="label">Growth rates to draw</legend>
        <label v-for="rate in GROWTH_RATES" :key="rate.id" class="explorer-check" :for="`${group}-${rate.id}`">
          <input
            :id="`${group}-${rate.id}`"
            type="checkbox"
            :checked="curves.includes(rate.id)"
            :disabled="isLast(rate.id)"
            @change="toggle(rate.id)"
          />
          <span class="explorer-key" :style="{ background: `var(--growth-${rate.id})` }" aria-hidden="true"></span>
          <span>{{ rate.name }}</span>
          {{ ' ' }}
          <span class="mono explorer-formula">{{ rate.formula }}</span>
        </label>
        <p v-if="curves.length === 1" class="explorer-note">One growth rate always stays switched on.</p>
      </fieldset>

      <fieldset v-if="editable" class="explorer-set">
        <legend class="label">Scale up the side</legend>
        <label class="explorer-check" :for="`${group}-linear-scale`">
          <input :id="`${group}-linear-scale`" type="radio" :name="group" value="linear" :checked="scale === 'linear'" @change="setScale('linear')" />
          <span>Ordinary: every line is the same number of steps above the last</span>
        </label>
        <label class="explorer-check" :for="`${group}-log-scale`">
          <input :id="`${group}-log-scale`" type="radio" :name="group" value="log" :checked="scale === 'log'" @change="setScale('log')" />
          <span>Tenfold: every line is ten times the one below it</span>
        </label>
      </fieldset>
    </div>

    <LineChart
      :series="chart.series"
      :x-domain="[1, size]"
      :y-max="chart.yMax"
      :scale="scale"
      x-label="Input size"
      y-label="Steps"
      :description="description"
      :legend="!editable"
    >
      <p v-if="cutNote" class="explorer-note">{{ cutNote }}</p>
      <p v-if="scale === 'log'" class="explorer-note">
        On the tenfold scale equal distances mean “ten times as many”, so a curve that climbs a little here is growing enormously.
        It cannot show 0, so anything under 1 step sits on the bottom line.
      </p>
    </LineChart>

    <div class="scroll-x" tabindex="0" role="region" :aria-label="`Steps for ${size} items`">
      <table class="explorer-table">
        <caption>
          For an input of {{ size }} items
        </caption>
        <thead>
          <tr>
            <th scope="col">Growth rate</th>
            <th scope="col">Steps</th>
            <th scope="col">At one step every millisecond</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in chart.rows" :key="row.id" :data-growth="row.id">
            <th scope="row">
              {{ row.name }} <span class="mono explorer-formula">{{ row.formula }}</span>
            </th>
            <td class="mono">{{ row.steps }}</td>
            <td>{{ row.time }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="explorer-caveat">
      The steps are worked out from each formula. The times are an illustration to give the numbers a feel: nothing here was timed,
      and a real computer does many more than one step in a millisecond.
    </p>

    <RevealBox summary="Every number in this chart, as a table">
      <div class="scroll-x" tabindex="0" role="region" aria-label="Steps for every input size in the chart">
        <table class="explorer-table is-full">
          <caption class="sr-only">
            Steps for every input size from 1 to {{ size }}
          </caption>
          <thead>
            <tr>
              <th scope="col">Input size</th>
              <th v-for="column in chart.columns" :key="column.id" scope="col">{{ column.name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in chart.table" :key="row.n">
              <th scope="row">{{ row.n }}</th>
              <td v-for="(value, index) in row.values" :key="chart.columns[index].id" class="mono">{{ value }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </RevealBox>
  </section>
</template>

<style scoped src="./explorer.css"></style>
