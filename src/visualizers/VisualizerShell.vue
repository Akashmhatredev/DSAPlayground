<script setup>
import { computed, defineAsyncComponent, watch } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { count } from '@/utils/words'
import { SPEEDS, useStepPlayer } from './player'
import ArrayView from './views/ArrayView.vue'
import BarsView from './views/BarsView.vue'
import GridView from './views/GridView.vue'
import MemoryView from './views/MemoryView.vue'
import StringView from './views/StringView.vue'
import VariablesView from './views/VariablesView.vue'

// The views for calls, trees of calls and boards are used by a few lessons
// only, so they are fetched when one of those visualizers first draws.
const CallStackView = defineAsyncComponent(() => import('./views/CallStackView.vue'))
const RecursionTreeView = defineAsyncComponent(() => import('./views/RecursionTreeView.vue'))
const BacktrackingTreeView = defineAsyncComponent(() => import('./views/BacktrackingTreeView.vue'))
const BoardView = defineAsyncComponent(() => import('./views/BoardView.vue'))
// So are the views of linked lists, stacks, queues, hash tables and Maps.
const LinkedListView = defineAsyncComponent(() => import('./views/LinkedListView.vue'))
const StackView = defineAsyncComponent(() => import('./views/StackView.vue'))
const QueueView = defineAsyncComponent(() => import('./views/QueueView.vue'))
const HashTableView = defineAsyncComponent(() => import('./views/HashTableView.vue'))
const MapView = defineAsyncComponent(() => import('./views/MapView.vue'))
// And the views of binary trees, heaps and prefix trees.
const TreeView = defineAsyncComponent(() => import('./views/TreeView.vue'))
const HeapView = defineAsyncComponent(() => import('./views/HeapView.vue'))
const TrieView = defineAsyncComponent(() => import('./views/TrieView.vue'))
// And the views of graphs: the graph, a table of distances, a priority queue, union-find's trees.
const GraphView = defineAsyncComponent(() => import('./views/GraphView.vue'))
const DistanceView = defineAsyncComponent(() => import('./views/DistanceView.vue'))
const PriorityQueueView = defineAsyncComponent(() => import('./views/PriorityQueueView.vue'))
const ForestView = defineAsyncComponent(() => import('./views/ForestView.vue'))
// And the views of dynamic programming tables, binary digits, string matching and intervals.
const DPTableView = defineAsyncComponent(() => import('./views/DPTableView.vue'))
const BitsView = defineAsyncComponent(() => import('./views/BitsView.vue'))
const PatternView = defineAsyncComponent(() => import('./views/PatternView.vue'))
const IntervalView = defineAsyncComponent(() => import('./views/IntervalView.vue'))

const props = defineProps({
  /** What this visualizer shows, in a few words. It names the whole box for screen readers. */
  title: { type: String, required: true },
  /** A trace made by running the real algorithm. See trace.js. */
  trace: { type: Object, required: true },
  /**
   * Which pictures to draw, in order: 'array', 'bars', 'grid', 'string', 'variables', 'memory', 'calls',
   * 'tree', 'choices', 'board', 'list', 'stack', 'queue', 'table', 'map', 'bintree', 'heap', 'trie',
   * 'graph', 'distances', 'pq', 'forest', 'dp', 'bits', 'match', 'intervals'.
   */
  views: { type: Array, required: true },
  /** How the work and the memory grow, in plain words: { time, space }. */
  complexity: { type: Object, required: true },
  /**
   * What was counted in this run, as a sentence. Without it the shell says
   * how many steps the run was shown in. A visualizer whose code keeps its
   * own count gives that count here, so that the two are not confused. A
   * trace may also carry its own, as `trace.counted`.
   */
  counted: { type: String, default: '' },
})

const emit = defineEmits([
  /** The learner has reached the last step of a run. */
  'finished',
])

const player = useStepPlayer(() => props.trace.steps)
const { index, playing, speed, total, atStart, atEnd, step } = player

watch(atEnd, (ended) => {
  if (ended && total.value > 1) emit('finished')
})

const speeds = SPEEDS.map(({ id, label }) => ({ value: id, label }))
const isSteps = computed(() => props.trace.language === 'text')
const prints = computed(() => props.trace.steps.some((entry) => entry.printed.length > 0))
const marked = computed(() => (step.value?.line ? [step.value.line] : []))
// A tree is laid out from the whole run, so that nothing in it moves as it grows.
const lastTree = computed(() => props.trace.steps.at(-1)?.tree ?? { nodes: [] })
// A prefix tree can lose nodes as well as gain them, so it is laid out from every node it ever had.
const everyTrieNode = computed(() => {
  const seen = new Map()
  for (const entry of props.trace.steps) for (const node of entry.trie?.nodes ?? []) if (!seen.has(node.id)) seen.set(node.id, { id: node.id, parent: node.parent })
  return [...seen.values()]
})

// Shortcuts work only while the keyboard is inside this box, and never take a
// key away from a control that needs it.
/**
 * True for a scrolling panel, such as the code on a narrow screen, that has
 * more in it than fits. With the keyboard on it, the arrow keys, Home, End
 * and Space are how it is scrolled, so the shortcuts leave them alone.
 */
function scrollsItsContent(element) {
  return element.getAttribute('role') === 'region' && (element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight)
}

function onKeydown(event) {
  const tag = event.target.tagName
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tag) || event.altKey || event.ctrlKey || event.metaKey) return
  if (scrollsItsContent(event.target)) return

  const actions = {
    ArrowRight: player.next,
    ArrowLeft: player.previous,
    Home: player.reset,
    End: () => player.seek(total.value - 1),
  }
  // On a button, Space presses that button, as it always does.
  if (event.key === ' ' && tag !== 'BUTTON') actions[' '] = player.toggle

  const action = actions[event.key]
  if (!action) return
  event.preventDefault()
  action()
}
</script>

<template>
  <section class="viz" tabindex="0" role="group" :aria-label="title" @keydown="onKeydown">
    <header class="viz-head">
      <h3 class="viz-title">{{ title }}</h3>
      <p class="viz-count label">Step {{ index + 1 }} of {{ total }}</p>
    </header>

    <div v-if="step" class="viz-body">
      <div class="viz-stage">
        <template v-for="view in views" :key="view">
          <ArrayView v-if="view === 'array' && step.array" :array="step.array" />
          <BarsView v-else-if="view === 'bars' && step.bars" :bars="step.bars" :counts="step.counts" />
          <GridView v-else-if="view === 'grid' && step.grid" :grid="step.grid" />
          <StringView v-else-if="view === 'string' && step.strings.length > 0" :strings="step.strings" />
          <VariablesView v-else-if="view === 'variables'" :scopes="step.scopes" />
          <MemoryView v-else-if="view === 'memory' && trace.memory" :steps="trace.steps" :index="index" :memory="trace.memory" />
          <BoardView v-else-if="view === 'board' && step.board" :board="step.board" />
          <CallStackView v-else-if="view === 'calls' && step.calls" :calls="step.calls" />
          <RecursionTreeView v-else-if="view === 'tree' && step.tree" :tree="step.tree" :whole="lastTree" />
          <BacktrackingTreeView v-else-if="view === 'choices' && step.tree" :tree="step.tree" :whole="lastTree" />
          <LinkedListView v-else-if="view === 'list' && step.list" :list="step.list" />
          <StackView v-else-if="view === 'stack' && step.stack" :stack="step.stack" />
          <QueueView v-else-if="view === 'queue' && step.queue" :queue="step.queue" />
          <HashTableView v-else-if="view === 'table' && step.tables.length > 0" :tables="step.tables" />
          <MapView v-else-if="view === 'map' && step.maps.length > 0" :maps="step.maps" />
          <TreeView v-else-if="view === 'bintree' && step.bintree" :tree="step.bintree" />
          <HeapView v-else-if="view === 'heap' && step.heap" :heap="step.heap" />
          <TrieView v-else-if="view === 'trie' && step.trie" :trie="step.trie" :whole="everyTrieNode" />
          <GraphView v-else-if="view === 'graph' && step.graph" :graph="step.graph" />
          <DistanceView v-else-if="view === 'distances' && step.distances" :distances="step.distances" />
          <PriorityQueueView v-else-if="view === 'pq' && step.pq" :pq="step.pq" />
          <ForestView v-else-if="view === 'forest' && step.forest" :forest="step.forest" />
          <DPTableView v-else-if="view === 'dp' && step.dp" :dp="step.dp" />
          <BitsView v-else-if="view === 'bits' && step.bits" :bits="step.bits" />
          <PatternView v-else-if="view === 'match' && step.match" :match="step.match" />
          <IntervalView v-else-if="view === 'intervals' && step.intervals" :intervals="step.intervals" />
        </template>

        <div v-if="prints" class="viz-printed">
          <p class="label viz-printed-title">Printed so far</p>
          <pre v-if="step.printed.length > 0" class="viz-printed-text">{{ step.printed.join('\n') }}</pre>
          <p v-else class="viz-printed-none mono">nothing yet</p>
        </div>
      </div>

      <div class="viz-code">
        <CodeBlock
          :code="trace.code"
          :language="trace.language"
          :highlight="marked"
          :label="isSteps ? 'The steps' : 'The code'"
        />
      </div>
    </div>

    <!-- What is happening now, in words. Read out as it changes. -->
    <div v-if="step" class="viz-now">
      <BaseTag tone="ink">{{ step.operation }}</BaseTag>
      {{ ' ' }}
      <p class="viz-note" aria-live="polite">{{ step.note }}</p>
    </div>

    <div class="viz-controls">
      <div class="cluster viz-buttons" role="group" aria-label="Playback">
        <BaseButton size="sm" :aria-disabled="atStart ? 'true' : undefined" @click="player.reset">
          <BaseIcon name="reset" size="sm" />
          Start again
        </BaseButton>
        <BaseButton size="sm" :aria-disabled="atStart ? 'true' : undefined" @click="player.previous">
          <BaseIcon name="step-back" size="sm" />
          Back
        </BaseButton>
        <BaseButton size="sm" variant="primary" :aria-disabled="total < 2 ? 'true' : undefined" @click="player.toggle">
          <BaseIcon :name="playing ? 'pause' : 'play'" size="sm" />
          {{ playing ? 'Pause' : atEnd ? 'Play again' : 'Play' }}
        </BaseButton>
        <BaseButton size="sm" :aria-disabled="atEnd ? 'true' : undefined" @click="player.next">
          <BaseIcon name="step-forward" size="sm" />
          Forward
        </BaseButton>
      </div>

      <BaseField class="viz-speed" type="select" label="Speed" :options="speeds" :model-value="speed" @update:model-value="player.setSpeed" />
      <BaseField
        class="viz-seek"
        type="range"
        label="Go to step"
        :min="1"
        :max="Math.max(total, 1)"
        :step="1"
        :model-value="index + 1"
        @update:model-value="(value) => player.seek(value - 1)"
      />
    </div>

    <!-- The result belongs to the last step: it is what the run produced. -->
    <div v-if="atEnd" class="viz-result" role="status">
      <p class="label viz-result-title">Result</p>
      <p class="viz-result-text">
        <BaseTag v-if="trace.result.correct === true" tone="success">Right answer</BaseTag>
        <BaseTag v-else-if="trace.result.correct === false" tone="danger">Wrong answer</BaseTag>
        {{ ' ' }}
        <span>{{ trace.result.text }}</span>
      </p>
    </div>

    <dl class="viz-facts">
      <div class="viz-fact">
        <dt class="label">Counted in this run</dt>
        <dd>{{ counted || trace.counted || `${count(total, 'step')} from start to finish.` }}</dd>
      </div>
      <div class="viz-fact">
        <dt class="label">How the work grows</dt>
        <dd>{{ complexity.time }}</dd>
      </div>
      <div class="viz-fact">
        <dt class="label">How the memory grows</dt>
        <dd>{{ complexity.space }}</dd>
      </div>
    </dl>

    <p class="viz-keys mono">
      With the keyboard inside this box: Space plays or pauses, Left and Right step, Home goes to the start, End to the
      finish.
    </p>
  </section>
</template>

<style scoped>
.viz {
  /* Named so that the layout inside can follow the width of the visualizer, not of the window. */
  container: viz / inline-size;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding: var(--space-5);
  border: var(--border-heavy);
  box-shadow: var(--shadow-md);
  background: var(--surface-raised);
}

.viz-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}

.viz-title {
  margin: 0;
  font-size: var(--font-size-md);
}

.viz-count {
  margin: 0;
  padding: var(--space-1) var(--space-2);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.viz-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}

.viz-stage {
  display: grid;
  /* One column that may be narrower than its widest picture: a long array scrolls inside its own box instead. */
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  padding: var(--space-4);
  border: var(--border-dashed);
  background: var(--surface-page);
}

.viz-code {
  min-inline-size: 0;
}

.viz-printed-title {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}

.viz-printed-text,
.viz-printed-none {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border-light);
  background: var(--surface-raised);
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
}

.viz-printed-none {
  color: var(--text-soft);
}

.viz-now {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-2) var(--space-3);
  /* Tall enough for two lines, so the controls below do not jump as notes change length. */
  min-block-size: 4.5rem;
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  background: var(--highlight);
}

.viz-note {
  flex: 1;
  min-inline-size: min(16rem, 100%);
  margin: 0;
  font-weight: var(--weight-medium);
}

/*
  The buttons, the speed and the slider sit in one row when there is room and
  wrap when there is not. The slider keeps a useful length: it moves to a row
  of its own rather than shrinking to a stub.
*/
.viz-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-4);
}

.viz-speed {
  flex: 0 1 10rem;
}

.viz-seek {
  flex: 1 1 14rem;
}

.viz-result {
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  background: var(--surface-page);
}

.viz-result-title {
  margin: 0 0 var(--space-2);
}

.viz-result-text {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  line-height: var(--leading-heading);
}

.viz-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
  gap: var(--space-4);
  margin: 0;
  padding-block-start: var(--space-4);
  border-block-start: var(--border-dashed);
  font-size: var(--font-size-sm);
}

.viz-fact dt {
  margin-block-end: var(--space-1);
  color: var(--text-soft);
}

.viz-fact dd {
  margin: 0;
}

.viz-keys {
  margin: 0;
  color: var(--text-soft);
}

/*
  The pictures and the code go side by side when the visualizer itself is wide
  enough, whatever the width of the window: on the Experiment page it shares
  the row with the list of things to try.
*/
@container viz (min-width: 44rem) {
  .viz-body {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}
</style>
