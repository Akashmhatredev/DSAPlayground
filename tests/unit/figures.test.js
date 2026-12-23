import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { lessonFigure, lessonFigureKeys } from '@/components/figures/lessonFigures'
import FigureExperiment from '@/components/figures/FigureExperiment.vue'
import FigureLearn from '@/components/figures/FigureLearn.vue'
import FigureUnderstand from '@/components/figures/FigureUnderstand.vue'

enableAutoUnmount(afterEach)

// The figures lessons use are found by their files, so a new one is covered the moment it is added.
const lessonFiles = import.meta.glob('/src/components/figures/lessons/Figure*.vue', { eager: true, import: 'default' })
const lessonFigures = Object.fromEntries(
  Object.entries(lessonFiles).map(([path, component]) => [path.match(/(Figure\w+)\.vue$/)[1], component]),
)

const figures = { FigureLearn, FigureExperiment, FigureUnderstand, ...lessonFigures }

// The text drawn inside a picture, as a list of its separate pieces.
const drawnText = (wrapper) => wrapper.findAll('text').map((text) => text.text())

describe.each(Object.entries(figures))('%s', (name, component) => {
  it('is announced as one image with a full description', () => {
    const wrapper = mount(component)

    expect(wrapper.element.tagName.toLowerCase()).toBe('svg')
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label').length).toBeGreaterThan(80)
    expect(wrapper.attributes('aria-label')).toMatch(/[.!?]$/)
  })

  it('scales with its container', () => {
    const wrapper = mount(component)

    expect(wrapper.classes()).toContain('figure')
    expect(wrapper.attributes('viewBox')).toMatch(/^0 0 \d+ \d+$/)
    expect(wrapper.attributes('width')).toBeUndefined()
  })

  it('puts into words every piece of text it draws', () => {
    // Someone who cannot see the picture must not miss anything written in it.
    const wrapper = mount(component)
    const description = wrapper.attributes('aria-label').toLowerCase()
    const words = drawnText(wrapper)
      .join(' ')
      .toLowerCase()
      .match(/[a-z]{4,}|\d+/g)

    for (const word of new Set(words)) expect(description, word).toContain(word)
  })
})

describe('FigureExperiment', () => {
  it('shows finished items, then the current one, then the ones still to come', () => {
    const wrapper = mount(FigureExperiment)
    const states = wrapper
      .findAll('g rect')
      .map((cell) => cell.classes().find((name) => name.startsWith('fig-')))

    expect(states).toEqual(['fig-done', 'fig-done', 'fig-active', 'fig-sheet', 'fig-sheet'])
  })
})

describe('FigureUnderstand', () => {
  it('ticks exactly one answer, the correct one', () => {
    const wrapper = mount(FigureUnderstand)

    expect(wrapper.findAll('rect.fig-done')).toHaveLength(1)
    expect(wrapper.findAll('g path')).toHaveLength(1)
    expect(wrapper.find('g:has(rect.fig-done) text').text()).toBe('the one you put on last')
  })
})

describe('lesson figures', () => {
  it('has one for each of the hundred and thirty-five lessons', () => {
    expect(lessonFigureKeys).toEqual([
      'array-growth',
      'array-index',
      'array-shift',
      'array-update',
      'array-walk',
      'bar-stretch',
      'bfs-rings',
      'binary-halving',
      'bracket-stack',
      'bst-path',
      'bubble-pass',
      'bucket-chains',
      'call-stack',
      'ceiling-line',
      'cheapest-first',
      'cinema-rows',
      'column-rules',
      'common-letters',
      'copy-inside-box',
      'counting-tally',
      'cycle-chase',
      'cycle-tests',
      'decision-fork',
      'dfs-dive',
      'dressing-order',
      'edge-checklist',
      'ends-first-swap',
      'euclid-squares',
      'every-link-rounds',
      'fall-back-jump',
      'farthest-reach',
      'fenwick-stretches',
      'fewest-coins',
      'fewest-vs-cheapest',
      'fib-tree',
      'first-last-insert',
      'friend-groups',
      'function-machine',
      'graph-kinds',
      'graph-ways',
      'grid-index',
      'grid-neighbours',
      'grid-ways',
      'growing-tree',
      'growth-ladder',
      'hash-buckets',
      'hash-spread',
      'heap-positions',
      'heap-sort-rounds',
      'heapify-levels',
      'height-depth',
      'increasing-run',
      'input-steps-output',
      'insert-node',
      'insert-order',
      'insertion-hand',
      'inversion-jumps',
      'knapsack-table',
      'labelled-boxes',
      'largest-coin-first',
      'level-queue',
      'linear-scan',
      'load-factor-grow',
      'loop-laps',
      'loop-shapes',
      'loop-vs-calls',
      'map-set-banana',
      'mask-subsets',
      'mask-tricks',
      'maze-backtrack',
      'merge-fronts',
      'merge-lanes',
      'merge-split',
      'nesting-dolls',
      'pair-pointers',
      'pairs-cancel',
      'palindrome-check',
      'parent-trees',
      'permutation-tree',
      'plate-stack',
      'prefix-tree',
      'probe-wrap',
      'problem-signals',
      'queens-board',
      'queue-front',
      'quick-partition',
      'read-write',
      'remembered-calls',
      'reverse-pointers',
      'ring-queue',
      'rolling-hash',
      'room-sweep',
      'rotate-right',
      'running-totals',
      'said-aloud',
      'segment-stretches',
      'selection-rounds',
      'settle-nearest',
      'seven-steps',
      'shift-compare',
      'sift-paths',
      'size-budget',
      'sort-chooser',
      'spiral-turn',
      'split-point',
      'stair-ways',
      'stopwatch-tally',
      'stress-loop',
      'string-chars',
      'string-copies',
      'subset-choices',
      'successor-copy',
      'switch-row',
      'take-or-leave',
      'three-cases',
      'three-edits',
      'three-orders',
      'through-stop',
      'top-down-bottom-up',
      'trace-table',
      'treasure-hunt',
      'tree-from-list',
      'tree-parts',
      'trie-collect',
      'two-shelves',
      'two-sum-lookup',
      'two-way-nodes',
      'two-ways-to-pay',
      'urgent-top',
      'village-cut',
      'waiting-stack',
      'window-grow-shrink',
      'window-queue',
      'window-slide',
      'yes-no-line',
    ])
  })

  it('names each figure after its file', () => {
    expect(Object.keys(lessonFigures).sort()).toEqual([
      'FigureArrayGrowth',
      'FigureArrayIndex',
      'FigureArrayShift',
      'FigureArrayUpdate',
      'FigureArrayWalk',
      'FigureBarStretch',
      'FigureBfsRings',
      'FigureBinaryHalving',
      'FigureBracketStack',
      'FigureBstPath',
      'FigureBubblePass',
      'FigureBucketChains',
      'FigureCallStack',
      'FigureCeilingLine',
      'FigureCheapestFirst',
      'FigureCinemaRows',
      'FigureColumnRules',
      'FigureCommonLetters',
      'FigureCopyInsideBox',
      'FigureCountingTally',
      'FigureCycleChase',
      'FigureCycleTests',
      'FigureDecisionFork',
      'FigureDfsDive',
      'FigureDressingOrder',
      'FigureEdgeChecklist',
      'FigureEndsFirstSwap',
      'FigureEuclidSquares',
      'FigureEveryLinkRounds',
      'FigureFallBackJump',
      'FigureFarthestReach',
      'FigureFenwickStretches',
      'FigureFewestCoins',
      'FigureFewestVsCheapest',
      'FigureFibTree',
      'FigureFirstLastInsert',
      'FigureFriendGroups',
      'FigureFunctionMachine',
      'FigureGraphKinds',
      'FigureGraphWays',
      'FigureGridIndex',
      'FigureGridNeighbours',
      'FigureGridWays',
      'FigureGrowingTree',
      'FigureGrowthLadder',
      'FigureHashBuckets',
      'FigureHashSpread',
      'FigureHeapPositions',
      'FigureHeapSortRounds',
      'FigureHeapifyLevels',
      'FigureHeightDepth',
      'FigureIncreasingRun',
      'FigureInputStepsOutput',
      'FigureInsertNode',
      'FigureInsertOrder',
      'FigureInsertionHand',
      'FigureInversionJumps',
      'FigureKnapsackTable',
      'FigureLabelledBoxes',
      'FigureLargestCoinFirst',
      'FigureLevelQueue',
      'FigureLinearScan',
      'FigureLoadFactorGrow',
      'FigureLoopLaps',
      'FigureLoopShapes',
      'FigureLoopVsCalls',
      'FigureMapSetBanana',
      'FigureMaskSubsets',
      'FigureMaskTricks',
      'FigureMazeBacktrack',
      'FigureMergeFronts',
      'FigureMergeLanes',
      'FigureMergeSplit',
      'FigureNestingDolls',
      'FigurePairPointers',
      'FigurePairsCancel',
      'FigurePalindromeCheck',
      'FigureParentTrees',
      'FigurePermutationTree',
      'FigurePlateStack',
      'FigurePrefixTree',
      'FigureProbeWrap',
      'FigureProblemSignals',
      'FigureQueensBoard',
      'FigureQueueFront',
      'FigureQuickPartition',
      'FigureReadWrite',
      'FigureRememberedCalls',
      'FigureReversePointers',
      'FigureRingQueue',
      'FigureRollingHash',
      'FigureRoomSweep',
      'FigureRotateRight',
      'FigureRunningTotals',
      'FigureSaidAloud',
      'FigureSegmentStretches',
      'FigureSelectionRounds',
      'FigureSettleNearest',
      'FigureSevenSteps',
      'FigureShiftCompare',
      'FigureSiftPaths',
      'FigureSizeBudget',
      'FigureSortChooser',
      'FigureSpiralTurn',
      'FigureSplitPoint',
      'FigureStairWays',
      'FigureStopwatchTally',
      'FigureStressLoop',
      'FigureStringChars',
      'FigureStringCopies',
      'FigureSubsetChoices',
      'FigureSuccessorCopy',
      'FigureSwitchRow',
      'FigureTakeOrLeave',
      'FigureThreeCases',
      'FigureThreeEdits',
      'FigureThreeOrders',
      'FigureThroughStop',
      'FigureTopDownBottomUp',
      'FigureTraceTable',
      'FigureTreasureHunt',
      'FigureTreeFromList',
      'FigureTreeParts',
      'FigureTrieCollect',
      'FigureTwoShelves',
      'FigureTwoSumLookup',
      'FigureTwoWayNodes',
      'FigureTwoWaysToPay',
      'FigureUrgentTop',
      'FigureVillageCut',
      'FigureWaitingStack',
      'FigureWindowGrowShrink',
      'FigureWindowQueue',
      'FigureWindowSlide',
      'FigureYesNoLine',
    ])
  })

  it.each(lessonFigureKeys.map((key) => [key]))('finds "%s" by its key and draws it', async (key) => {
    // A figure is fetched on demand, so it is drawn inside a host, as a lesson would draw it.
    const wrapper = mount({ render: () => h(lessonFigure(key)) })
    await vi.dynamicImportSettled()
    await flushPromises()

    expect(wrapper.find('svg.figure').attributes('role')).toBe('img')
  })

  it('gives the same component each time a key is asked for', () => {
    expect(lessonFigure('loop-laps')).toBe(lessonFigure('loop-laps'))
  })

  it('has nothing for a key that is not a figure', () => {
    expect(lessonFigure('no-such-figure')).toBeNull()
    expect(lessonFigure('constructor')).toBeNull()
    expect(lessonFigure(undefined)).toBeNull()
  })
})

describe('FigureDecisionFork', () => {
  it('highlights exactly one branch, the one the example value takes', () => {
    const wrapper = mount(lessonFigures.FigureDecisionFork)

    // age is 11, so "age >= 13" is false.
    expect(wrapper.findAll('rect.fig-active')).toHaveLength(1)
    expect(wrapper.attributes('aria-label')).toContain('the false branch is the one taken')
    expect(wrapper.find('g:has(rect.fig-active) .fig-body').text()).toBe('Sorry, too young.')
  })
})

describe('FigureFunctionMachine', () => {
  it('shows a result that really is what the machine makes of its arguments', () => {
    const wrapper = mount(lessonFigures.FigureFunctionMachine)
    const [first, second] = wrapper.findAll('rect.fig-active + text').map((text) => Number(text.text()))
    const result = Number(wrapper.find('rect.fig-done + text').text())

    expect(wrapper.find('.fig-body').text()).toBe('return a + b')
    expect(first + second).toBe(result)
  })
})

describe('FigureTraceTable', () => {
  it('shows totals that really are the running sum of the prices', () => {
    const wrapper = mount(lessonFigures.FigureTraceTable)
    const rows = wrapper.findAll('g:has(.fig-body)').map((row) => row.findAll('text').map((text) => text.text()))

    let total = 0
    for (const [line, price, shown] of rows) {
      if (price !== '—') total += Number(price)
      expect(Number(shown), line).toBe(total)
    }
    expect(rows).toHaveLength(4)
    expect(total).toBe(10)
  })
})

describe('FigureInputStepsOutput', () => {
  it('shows an output that really is the largest of the input', () => {
    const wrapper = mount(lessonFigures.FigureInputStepsOutput)
    const input = wrapper.findAll('rect.fig-sunk + text').map((text) => Number(text.text()))

    expect(input).toEqual([4, 9, 2, 7])
    expect(Number(wrapper.find('rect.fig-done + text').text())).toBe(Math.max(...input))
  })
})
