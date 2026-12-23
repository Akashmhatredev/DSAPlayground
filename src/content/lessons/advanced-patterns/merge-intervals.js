// Lesson 1 of "Advanced algorithm patterns". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'merge-intervals',
  module: 'advanced-patterns',
  title: 'Merging intervals',
  summary:
    'Interval merging joins every pair of intervals that overlap or touch: sort them by start, then go through once, stretching the last merged interval or starting a new one. The sort makes it O(n log n).',

  terms: [
    {
      term: 'interval merging',
      meaning: 'Turning a list of intervals into the fewest intervals that cover exactly the same points, by joining the ones that overlap or touch.',
    },
  ],

  intro: [
    'This module is a toolbox of problem shapes that come up again and again. Each lesson adds one tool, and a sign that tells you when to reach for it.',
    'The first tool is about intervals. In the greedy lessons you chose as many intervals as possible that did not overlap, and dropped the rest. Here you keep every interval and join the ones that overlap: 1 to 3 and 2 to 6 become 1 to 6.',
  ],

  why: [
    'Lists of intervals are everywhere: meetings in a calendar, the hours a machine was busy, the stretches of a chromosome a study covers, ranges of network addresses. The first question is often simply: which parts are covered at all? A calendar wants to show busy blocks, not twelve overlapping meetings, and a report wants the total time covered without counting any minute twice.',
    'Comparing every pair and joining the ones that overlap works, but each join can create a new overlap, so you go round again and again: n² comparisons a round, or worse. Sorting first changes everything. Once the intervals are in order of their starts, one pass is enough.',
  ],

  analogy: [
    'A good toolbox has a hammer, a saw and a tape measure, and half the skill is knowing which tool the job needs. This module fills a toolbox with problem shapes. The sign for this tool is a list of stretches that may overlap.',
    'Picture your diary for a busy day: meetings from 9 to 10, from 9:30 to 11, and from 13 to 14. A friend asks when you are busy. You would not read out three meetings. You would say: 9 to 11, and 13 to 14. Without thinking about it, you went through the meetings in order of start time, and whenever one began before the last busy block ended, you stretched the block. That habit is the tool.',
  ],

  beginner: [
    'An interval here is a start and an end on a line, written [start, end]. [1, 3] covers every point from 1 to 3, both ends included. Two intervals overlap when one starts before the other ends: [1, 3] and [2, 6] overlap. [1, 3] and [3, 5] touch at 3, and touching counts too, because 3 is in both.',
    '**Interval merging** turns a list of intervals into the fewest intervals that cover exactly the same points. The lesson’s example has four: [1, 3], [2, 6], [8, 10] and [15, 18]. [1, 3] and [2, 6] overlap and become [1, 6]; the other two overlap nothing. The answer is [1, 6], [8, 10] and [15, 18].',
    'The method has two steps:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Sort the intervals by their start.',
        'Go through them in that order, keeping a list of merged intervals. If the next interval starts no later than the last merged one ends, they overlap or touch: stretch the last one’s end to whichever end is further. Otherwise there is a gap, and the next interval starts a new merged one.',
      ],
    },
    {
      type: 'table',
      caption: 'Merging [1, 3], [2, 6], [8, 10] and [15, 18], already in order of start',
      head: ['Interval', 'Against the last merged one', 'What happens', 'Merged so far'],
      rows: [
        ['[1, 3]', 'there is none yet', 'start the list', '[1, 3]'],
        ['[2, 6]', '2 ≤ 3, the end of [1, 3]', 'stretch to the larger end, 6', '[1, 6]'],
        ['[8, 10]', '8 > 6, the end of [1, 6]', 'a gap: start a new one', '[1, 6], [8, 10]'],
        ['[15, 18]', '15 > 10', 'a gap: start a new one', '[1, 6], [8, 10], [15, 18]'],
      ],
    },
    'Why “the larger end”, and not simply the new end? Because an interval can sit inside another. After [1, 10], the interval [2, 3] overlaps it, but the merged end must stay at 10, not shrink to 3. `Math.max` keeps the further one.',
    {
      type: 'code',
      code: {
        javascript: `function mergeIntervals(intervals) {
  const sorted = intervals.slice()
  sorted.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (merged.length > 0 && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }
  return merged
}

for (const [start, end] of mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]])) {
  console.log(start + '-' + end)
}
`,
      },
      caption: 'Prints 1-6, then 8-10, then 15-18.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the toolbox',
      text: 'The tool is “sort by start, then stretch or start new”. The sign that it fits is a list of stretches, of time or of anything else, where you care about what is covered rather than about each stretch on its own.',
    },
  ],

  technical: [
    'Why one pass is enough after sorting. The loop invariant is: `merged` holds the merged intervals of everything seen so far, in order, and only its last one can still grow. Every later interval starts at or after the current one, so it can never reach back past the last merged interval to an earlier one. And once an interval starts after the last merged end, every later interval starts later still, so that merged interval is final.',
    'Sorting by end instead does not work. A counterexample: [2, 3], [4, 5] and [1, 10] are already in order of end, and one pass gives [2, 3] and [4, 10], although [1, 10] covers all three. Sorting by start puts [1, 10] first, and the pass gives [1, 10].',
    'Touching: `start <= last[1]` joins [1, 3] and [3, 5]. Sometimes intervals do not include their end, as with meetings from 10 to 11 and from 11 to 12, which do not clash. For “when am I busy?” joining them is still right; for “do any two clash?” use `<` instead.',
    'Do not change the caller’s intervals. `slice()` copies the list before sorting, and the loop pushes a new array [start, end] rather than the caller’s own, so changing `last[1]` only ever changes the copy. Without a comparator, `sort` compares arrays as text: [10, 12] would come before [2, 4], because "1" comes before "2".',
    'Cost: the sort is O(n log n) and the pass O(n). The built-in sort in Chrome is adaptive, so intervals that are already in order cost about n comparisons, and the best case is O(n). The sorted copy and the merged list take O(n) memory. Once merged, other questions are one pass more: the free time is the gaps between merged intervals, and the total covered is the sum of their lengths.',
  ],

  figures: [
    {
      figure: 'merge-lanes',
      caption:
        'The lesson’s example on a number line. Sorted by start, [1, 3] and [2, 6] overlap, so they become one merged interval, [1, 6]; [8, 10] and [15, 18] each start after the last merged one ends.',
    },
  ],

  walkthrough: {
    intro: 'Merging the lesson’s four intervals, this time typed out of order, then printing the free time between the merged ones.',
    code: {
      javascript: `function mergeIntervals(intervals) {
  const sorted = intervals.slice()
  sorted.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (merged.length > 0 && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }
  return merged
}

const busy = mergeIntervals([[8, 10], [1, 3], [15, 18], [2, 6]])
for (const [start, end] of busy) {
  console.log(start + '-' + end)
}
for (let k = 1; k < busy.length; k++) {
  console.log('free ' + busy[k - 1][1] + '-' + busy[k][0])
}
`,
    },
    steps: [
      { lines: [16], text: 'Merge four intervals, given out of order.' },
      { lines: [1, 3], text: 'mergeIntervals copies the list and sorts the copy by start: [1, 3], [2, 6], [8, 10], [15, 18]. The caller’s list is left as it was.' },
      { lines: [4], text: 'The merged list starts empty.' },
      { lines: [5, 6], text: 'The first interval is [1, 3]. There is no last merged interval yet.' },
      { lines: [9, 10], text: 'So [1, 3] starts the merged list.' },
      { lines: [5, 8], text: '[2, 6] starts at 2, no later than 3, the last end: stretch it to Math.max(3, 6), 6. Merged: [1, 6].' },
      { lines: [5, 10], text: '[8, 10] starts after 6: a new merged interval. [15, 18] starts after 10: another.' },
      { lines: [13], text: 'Return [1, 6], [8, 10] and [15, 18].' },
      { lines: [17, 19], text: 'Print each merged interval as start-end.' },
      { lines: [20, 22], text: 'Between each merged interval and the next there is a gap: from 6 to 8, and from 10 to 15. Print them as free time.' },
    ],
    output: ['1-6', '8-10', '15-18', 'free 6-8', 'free 10-15'],
  },

  complexity: {
    time: {
      summary: 'O(n log n) for n intervals: sorting them by start costs about n log₂ n comparisons, and the pass that merges them looks at each interval once.',
      best: 'The intervals are already in order of start. Chrome’s built-in sort is adaptive and checks them with about n comparisons, so the whole run is about 2n steps.',
      average: 'The sort costs about n log₂ n comparisons, and the pass adds n.',
      worst: 'The same: the sort’s n log₂ n, whatever the intervals are. The pass never does more than one step for each interval.',
      growth: { best: 'linear', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Sorting n items by comparing them costs about n log₂ n comparisons.',
        'The pass looks at each interval once and does a fixed amount of work: n steps.',
        'So the sort is the bigger cost.',
      ],
    },
    space: {
      summary: 'O(n): the sorted copy and the merged list each hold at most one entry for each interval.',
      growth: 'linear',
      why: ['The sorted copy has exactly n entries.', 'The merged list has n entries when nothing overlaps.'],
    },
  },

  prosCons: {
    pros: [
      'After the sort, one pass with one comparison per interval.',
      'Short and hard to get wrong once you know the two steps.',
      'Works for any numbers: negative, with decimals, or times of day.',
      'The merged list makes free time and total coverage one more pass.',
    ],
    cons: [
      'The sort costs O(n log n) even when hardly anything overlaps.',
      'It needs the whole list at once; intervals that arrive one by one need a structure that stays sorted.',
      'You must decide whether touching intervals join, and write <= or < to match.',
    ],
  },

  mistakes: [
    {
      title: 'Sorting without a comparator',
      text: 'With no comparator, sort compares the arrays as text, and [10, 12] comes before [2, 4]. The pass then starts from the wrong interval and swallows the rest into it.',
      wrong: {
        javascript: `const sorted = [[2, 4], [10, 12], [3, 11]]
sorted.sort()
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = Math.max(last[1], end)
  } else {
    merged.push([start, end])
  }
}
console.log(merged[0][0] + '-' + merged[0][1])
`,
      },
      right: {
        javascript: `const sorted = [[2, 4], [10, 12], [3, 11]]
sorted.sort((a, b) => a[0] - b[0])
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = Math.max(last[1], end)
  } else {
    merged.push([start, end])
  }
}
console.log(merged[0][0] + '-' + merged[0][1])
`,
      },
    },
    {
      title: 'Taking the new end instead of the larger end',
      text: 'Writing last[1] = end shrinks a merged interval whenever the next one sits inside it: [1, 10] then [2, 3] gives [1, 3], and [4, 8] then looks like a separate interval. Use Math.max(last[1], end).',
    },
    {
      title: 'Changing the caller’s intervals',
      text: 'Sorting the list you were given, or pushing the caller’s own [start, end] arrays into merged, means that changing last[1] rewrites the caller’s data. Copy with slice() and push new arrays.',
    },
  ],

  applications: [
    {
      title: 'Calendars and free time',
      text: 'To find a time when several people are all free, put everyone’s meetings into one list, merge it, and read the gaps between the merged blocks.',
    },
    {
      title: 'Regions of a genome',
      text: 'The bedtools program, used in genomics, has a merge command that combines overlapping or touching regions of a chromosome into single regions, which is interval merging on a very long line.',
    },
    {
      title: 'Ranges of network addresses',
      text: 'Python’s ipaddress module has collapse_addresses, which joins overlapping and neighbouring blocks of addresses into the fewest blocks that cover the same addresses.',
    },
  ],

  interview: [
    {
      id: 'merge-intervals-why-sort',
      level: 'intermediate',
      type: 'concept',
      question: 'Why do you sort the intervals by start before merging them, and why is one pass then enough? Would sorting by end work?',
      expects:
        'After sorting by start, a later interval can only overlap the last merged interval, never an earlier one, and once one starts after the last merged end, that merged interval is final. Sorting by end fails: [2, 3], [4, 5], [1, 10] in order of end gives [2, 3], [4, 10] instead of [1, 10].',
      approach: 'State what the pass keeps true, then look for a list that breaks it when sorted by end.',
      steps: [
        'Sorted by start, every later interval starts at or after the current one.',
        'So it can only reach the last merged interval; earlier ones end before that one starts.',
        'By end, a long interval with an early start can come last, after shorter ones were already closed.',
      ],
      why: 'The pass only ever compares with the last merged interval, which is safe exactly when starts never go backwards.',
      alternatives: ['Sorting by end works if you go through the list from the right, comparing starts: it is the same idea, mirrored.'],
      hints: ['Which merged interval can a new interval overlap?', 'Try a long interval that ends last but starts first.'],
      followUps: ['What is the cost of the whole method?', 'How would you merge a new interval into an already merged list?'],
    },
    {
      id: 'merge-intervals-insert',
      level: 'intermediate',
      type: 'coding',
      question:
        'You are given intervals already sorted by start and not overlapping, and one new interval. Return the list with the new interval added and merged, without sorting again. Write it as a function `insertInterval(intervals, added)`.',
      expects:
        'One pass in three parts: copy the intervals that end before the new one starts; merge every interval that starts no later than the new one ends, widening it with Math.min and Math.max; copy the rest. O(n) time and memory.',
      approach: 'The list is already sorted, so the new interval only touches one run of neighbours in the middle.',
      steps: [
        'Copy every interval whose end is before the new start.',
        'While the next interval starts no later than the new end, widen the new interval and skip it.',
        'Add the widened interval, then copy the rest.',
      ],
      code: {
        javascript: `function insertInterval(intervals, added) {
  const result = []
  let start = added[0]
  let end = added[1]
  let i = 0
  while (i < intervals.length && intervals[i][1] < start) {
    result.push(intervals[i])
    i++
  }
  while (i < intervals.length && intervals[i][0] <= end) {
    start = Math.min(start, intervals[i][0])
    end = Math.max(end, intervals[i][1])
    i++
  }
  result.push([start, end])
  while (i < intervals.length) {
    result.push(intervals[i])
    i++
  }
  return result
}

const parts = []
for (const [start, end] of insertInterval([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8])) {
  parts.push(start + '-' + end)
}
console.log(parts.join(', '))
`,
      },
      why: 'The old list is sorted and has no overlaps, so the intervals the new one touches form one run, and everything before or after it stays as it was.',
      complexity: { time: 'O(n): each interval is looked at once.', space: 'O(n) for the new list.' },
      alternatives: ['Add the new interval to the list and run the full merge: correct, but O(n log n) because of the sort.'],
      hints: ['Which intervals cannot touch the new one?', 'How do you know when to stop widening?', 'Three loops, one after another.'],
      run: {
        kind: 'function',
        functionName: 'insertInterval',
        starter: {
          javascript: `function insertInterval(intervals, added) {
  // Return a new list of intervals [start, end], sorted by start, with added merged in
  return []
}
`,
        },
        tests: [
          { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], returns: [[1, 2], [3, 10], [12, 16]] },
          { args: [[], [5, 7]], returns: [[5, 7]] },
          { args: [[[1, 3], [6, 9]], [2, 5]], returns: [[1, 5], [6, 9]] },
          { args: [[[1, 5]], [6, 8]], returns: [[1, 5], [6, 8]] },
          { args: [[[3, 5]], [1, 2]], returns: [[1, 2], [3, 5]] },
          { args: [[[1, 2], [5, 6]], [2, 5]], returns: [[1, 6]] },
        ],
      },
      followUps: ['What if the intervals arrived one at a time for ever?', 'How would you remove a stretch from the list instead?'],
    },
    {
      id: 'merge-intervals-debug',
      level: 'beginner',
      type: 'debugging',
      question: 'This should print 1-10, because [2, 3] and [4, 8] lie inside [1, 10]. It prints 1-3 and 4-8. Find the bug.',
      snippet: {
        javascript: `const sorted = [[1, 10], [2, 3], [4, 8]]
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = end
  } else {
    merged.push([start, end])
  }
}
for (const [start, end] of merged) {
  console.log(start + '-' + end)
}
`,
      },
      expects: 'Line 6 takes the new end, which shrinks [1, 10] to [1, 3] when [2, 3] joins it. Then [4, 8] starts after 3 and becomes separate. The end must be Math.max(last[1], end).',
      approach: 'Follow the merged list through the three intervals and watch its last end.',
      steps: [
        '[1, 10] starts the list.',
        '[2, 3] overlaps, and last[1] = end sets the end to 3: the merged interval shrinks.',
        '[4, 8] starts after 3, so it starts a new one. Fix: last[1] = Math.max(last[1], end).',
      ],
      code: {
        javascript: `const sorted = [[1, 10], [2, 3], [4, 8]]
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = Math.max(last[1], end)
  } else {
    merged.push([start, end])
  }
}
for (const [start, end] of merged) {
  console.log(start + '-' + end)
}
`,
      },
      why: 'Merging can only make an interval longer. Math.max keeps whichever end reaches further.',
      complexity: { time: 'O(n): one pass over the sorted intervals.', space: 'O(n) for the merged list.' },
      alternatives: ['Write the check out in full: only when `end` is bigger than `last[1]`, set `last[1] = end`. It does the same as Math.max.'],
      hints: ['Watch the end of the merged interval after [2, 3].', 'Can merging ever make an interval shorter?'],
      followUps: ['Which test would have caught this?', 'What does the code print for [[1, 3], [3, 5]]?'],
    },
  ],

  exercises: [
    {
      id: 'merge-intervals-merge',
      title: 'Merge the intervals',
      level: 'intermediate',
      kind: 'function',
      functionName: 'merge',
      prompt: [
        'Write `merge(intervals)`. Each interval is [start, end] with start ≤ end. Return the merged intervals, sorted by start, joining every pair that overlaps or touches. Do not change the arrays you are given.',
      ],
      examples: [
        { input: 'merge([[1, 3], [2, 6], [8, 10], [15, 18]])', output: '[[1, 6], [8, 10], [15, 18]]' },
        { input: 'merge([[1, 3], [3, 5]])', output: '[[1, 5]]', note: 'Touching intervals join.' },
      ],
      constraints: ['0 to 20 intervals.', 'Starts and ends are whole numbers from −100 to 100.'],
      starter: {
        javascript: `function merge(intervals) {
  return intervals
}
`,
      },
      tests: [
        { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], returns: [[1, 6], [8, 10], [15, 18]] },
        { args: [[]], returns: [] },
        { args: [[[5, 9]]], returns: [[5, 9]] },
        { args: [[[1, 3], [3, 5]]], returns: [[1, 5]] },
        { args: [[[8, 10], [1, 4], [9, 12], [2, 3]]], returns: [[1, 4], [8, 12]] },
        { args: [[[-5, -1], [-3, 2], [4, 4]]], returns: [[-5, 2], [4, 4]] },
      ],
      hints: [
        'Two intervals [a, b] and [c, d] overlap or touch when a ≤ d and c ≤ b.',
        'Sort a copy by start first: then each interval only needs comparing with the last merged one.',
        'If it starts no later than the last end, set the last end to Math.max(last end, its end); otherwise push a new [start, end].',
      ],
      solutions: [
        {
          title: 'Join any overlapping pair until none is left',
          code: {
            javascript: `function merge(intervals) {
  const list = []
  for (const [start, end] of intervals) {
    list.push([start, end])
  }
  let changed = true
  while (changed) {
    changed = false
    for (let a = 0; a < list.length && !changed; a++) {
      for (let b = a + 1; b < list.length && !changed; b++) {
        if (list[a][0] <= list[b][1] && list[b][0] <= list[a][1]) {
          list[a] = [Math.min(list[a][0], list[b][0]), Math.max(list[a][1], list[b][1])]
          list.splice(b, 1)
          changed = true
        }
      }
    }
  }
  list.sort((x, y) => x[0] - y[0])
  return list
}
`,
          },
          explanation: 'Look for any two intervals that overlap, replace them by one that covers both, and start looking again, until no pair overlaps. Then sort. It needs no insight, but every join restarts the search.',
          complexity: { time: 'O(n³): up to n joins, each found by checking up to n² pairs.', space: 'O(n) for the copy.' },
        },
        {
          title: 'Sort by start, then one pass',
          code: {
            javascript: `function merge(intervals) {
  const sorted = intervals.slice()
  sorted.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (merged.length > 0 && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }
  return merged
}
`,
          },
          explanation: 'Sorted by start, an interval can only overlap the last merged one, so one comparison each is enough. New arrays are pushed, so the caller’s intervals are never changed.',
          complexity: { time: 'O(n log n) for the sort; the pass is O(n).', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'merge-intervals-free-time',
      title: 'Free time in a day',
      level: 'intermediate',
      kind: 'function',
      functionName: 'freeTime',
      prompt: [
        'Write `freeTime(busy, dayStart, dayEnd)`. `busy` is a list of meetings [start, end] in whole hours, each with start < end, in any order; they may overlap, and may begin before the day or end after it. Return, in order, every stretch between dayStart and dayEnd that no meeting covers, as [start, end].',
      ],
      examples: [
        { input: 'freeTime([[9, 10], [9, 11], [13, 14]], 8, 17)', output: '[[8, 9], [11, 13], [14, 17]]' },
        { input: 'freeTime([[9, 12], [12, 13]], 9, 17)', output: '[[13, 17]]', note: 'Back-to-back meetings leave no gap.' },
      ],
      constraints: ['0 to 20 meetings.', 'Hours are whole numbers from 0 to 24, and dayStart < dayEnd.'],
      starter: {
        javascript: `function freeTime(busy, dayStart, dayEnd) {
  return [[dayStart, dayEnd]]
}
`,
      },
      tests: [
        { args: [[[9, 10], [9, 11], [13, 14]], 8, 17], returns: [[8, 9], [11, 13], [14, 17]] },
        { args: [[], 9, 17], returns: [[9, 17]] },
        { args: [[[8, 17]], 9, 17], returns: [] },
        { args: [[[9, 12], [12, 13]], 9, 17], returns: [[13, 17]] },
        { args: [[[14, 15], [10, 11]], 10, 15], returns: [[11, 14]] },
        { args: [[[7, 9], [16, 18]], 8, 17], returns: [[9, 16]] },
      ],
      hints: [
        'Merge the meetings first: then the free time is the gaps between merged blocks.',
        'Keep a cursor, the earliest time not yet known to be busy, starting at dayStart.',
        'For each merged block, if it starts after the cursor, the stretch from the cursor to its start (but not past dayEnd) is free. Then move the cursor to the larger of itself and the block’s end. Finally, anything from the cursor to dayEnd is free.',
      ],
      solutions: [
        {
          title: 'Hour by hour',
          code: {
            javascript: `function freeTime(busy, dayStart, dayEnd) {
  const free = []
  for (let hour = dayStart; hour < dayEnd; hour++) {
    let taken = false
    for (const [start, end] of busy) {
      if (start <= hour && hour + 1 <= end) {
        taken = true
      }
    }
    if (!taken) {
      const last = free[free.length - 1]
      if (free.length > 0 && last[1] === hour) {
        last[1] = hour + 1
      } else {
        free.push([hour, hour + 1])
      }
    }
  }
  return free
}
`,
          },
          explanation: 'Because times are whole hours, check each hour of the day against every meeting, and join free hours that follow one another. It only works because the hours are whole numbers.',
          complexity: { time: 'O(H × n) for H hours in the day and n meetings.', space: 'O(H) for the free list.' },
        },
        {
          title: 'Merge, then read the gaps',
          code: {
            javascript: `function freeTime(busy, dayStart, dayEnd) {
  const sorted = busy.slice()
  sorted.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (merged.length > 0 && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }
  const free = []
  let cursor = dayStart
  for (const [start, end] of merged) {
    if (start > cursor && cursor < dayEnd) {
      free.push([cursor, Math.min(start, dayEnd)])
    }
    cursor = Math.max(cursor, end)
  }
  if (cursor < dayEnd) {
    free.push([cursor, dayEnd])
  }
  return free
}
`,
          },
          explanation: 'Merge the meetings, then walk a cursor from the start of the day: every gap before a merged block is free, cut off at the end of the day. Meetings outside the day only move the cursor. It works for any times, not just whole hours.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'merge-intervals',
    input: { stretches: [[1, 3], [2, 6], [8, 10], [15, 18]] },
    intro: 'The lesson’s example. Watch the sort, then the single pass: each interval either stretches the last merged one or starts a new one in the result lane.',
  },

  experiment: {
    visualizer: 'merge-intervals',
    intro: 'Type your own intervals, in any order, and run the merge. The visualizer calls them stretches.',
    tasks: [
      'Choose "Stretches that touch". Predict whether 1-3 and 3-5 become one, then check. What would change if touching did not count?',
      'Choose "Typed out of order". Predict the order after the sort, and how many merged intervals come out.',
      'Choose "One inside another". Predict the end of the merged interval after 2-3 joins 1-10, then check.',
      'Type five intervals with a gap between each. Predict how many steps say "extend", then run it.',
    ],
  },

  quiz: [
    {
      id: 'merge-intervals-quiz-sort',
      type: 'choice',
      question: 'Before the single pass, what must the intervals be sorted by?',
      options: [
        { text: 'Their start.', correct: true, why: 'Then every later interval starts at or after the current one, so it can only overlap the last merged interval.' },
        { text: 'Their end.', why: 'A long interval that starts first can end last; sorted by end it comes after shorter ones that were already closed.' },
        { text: 'Their length.', why: 'Length says nothing about where an interval sits, so neighbours on the line can end up far apart in the list.' },
        { text: 'Nothing: the order does not matter.', why: 'Unsorted, a later interval can overlap any earlier merged one, and comparing with the last one misses it.' },
      ],
    },
    {
      id: 'merge-intervals-quiz-output',
      type: 'output',
      question: 'What does this code print?',
      code: {
        javascript: `const sorted = [[1, 4], [4, 6], [7, 8]]
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = Math.max(last[1], end)
  } else {
    merged.push([start, end])
  }
}
for (const [start, end] of merged) {
  console.log(start + '-' + end)
}
`,
      },
      answer: ['1-6', '7-8'],
      why: '[4, 6] starts at 4, the end of [1, 4], so they touch and join into [1, 6]. [7, 8] starts after 6, so it stays separate, even though 6 and 7 are neighbours.',
    },
    {
      id: 'merge-intervals-quiz-max',
      type: 'blank',
      question: 'Fill in the gap so that intervals inside another one do not shrink it. The code should print 1-10.',
      code: {
        javascript: `const sorted = [[1, 10], [2, 3], [4, 8]]
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = ___
  } else {
    merged.push([start, end])
  }
}
for (const [start, end] of merged) {
  console.log(start + '-' + end)
}
`,
      },
      answers: ['Math.max(last[1], end)', 'Math.max(end, last[1])', 'Math.max(last[1],end)', 'Math.max(end,last[1])'],
      prints: ['1-10'],
      why: 'The merged end must be whichever reaches further. Taking end alone would shrink [1, 10] to [1, 3].',
    },
    {
      id: 'merge-intervals-quiz-comparator',
      type: 'bug',
      question: 'This should print 2-12. It prints 10-12. Which line is wrong?',
      code: {
        javascript: `const sorted = [[2, 4], [10, 12], [3, 11]]
sorted.sort()
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = Math.max(last[1], end)
  } else {
    merged.push([start, end])
  }
}
for (const [start, end] of merged) {
  console.log(start + '-' + end)
}
`,
      },
      line: 2,
      fixed: {
        javascript: `const sorted = [[2, 4], [10, 12], [3, 11]]
sorted.sort((a, b) => a[0] - b[0])
const merged = []
for (const [start, end] of sorted) {
  const last = merged[merged.length - 1]
  if (merged.length > 0 && start <= last[1]) {
    last[1] = Math.max(last[1], end)
  } else {
    merged.push([start, end])
  }
}
for (const [start, end] of merged) {
  console.log(start + '-' + end)
}
`,
      },
      fixedPrints: ['2-12'],
      why: 'Without a comparator, sort compares the arrays as text, "10,12" before "2,4", so [10, 12] comes first and swallows the others. Sorted by start, [2, 4], [3, 11] and [10, 12] chain into 2-12.',
    },
    {
      id: 'merge-intervals-quiz-order',
      type: 'order',
      question: 'Put what happens to [8, 10], [1, 3], [15, 18] and [2, 6] in order.',
      steps: [
        'Sort a copy by start: [1, 3], [2, 6], [8, 10], [15, 18].',
        'Start the merged list with [1, 3].',
        'Stretch it to [1, 6], because [2, 6] starts before 3.',
        'Start a new merged interval with [8, 10].',
        'Start another with [15, 18].',
      ],
      why: 'The sort comes first; then the pass meets the intervals in order of start, stretching the last merged one or starting a new one.',
    },
    {
      id: 'merge-intervals-quiz-cost',
      type: 'choice',
      question: 'Merging n intervals in random order costs O(n log n). Where does the log n come from?',
      options: [
        { text: 'The sort by start.', correct: true, why: 'Sorting by comparing costs about n log₂ n comparisons; the pass after it is only n steps.' },
        { text: 'The pass, because it compares each interval with all the merged ones.', why: 'It compares each interval with the last merged one only: one comparison each, n in all.' },
        { text: 'Math.max, which halves the work each time.', why: 'Math.max compares two numbers in one step; nothing is halved.' },
        { text: 'Pushing to the merged list.', why: 'Pushing onto the end of an array is a constant-time step, done at most n times.' },
      ],
    },
  ],

  takeaways: [
    'Interval merging joins every interval that overlaps or touches another into the fewest intervals covering the same points.',
    'Sort by start, then one pass: stretch the last merged interval to Math.max of the two ends, or start a new one.',
    'Sorting by start is what makes one pass enough; sorting by end does not work.',
    'It costs O(n log n) for the sort and O(n) memory, and the merged list answers free time and total coverage in one more pass.',
    'The sign for this tool: a list of stretches where what matters is what they cover together.',
  ],

  related: [
    { lesson: 'interval-scheduling', why: 'Intervals again, but choosing the most that do not overlap instead of joining them.' },
    { lesson: 'choosing-a-sort', why: 'The built-in sort and its comparator, which this method rests on.' },
    { lesson: 'line-sweep', why: 'The next tool for intervals: one pass along the timeline, counting as it goes.' },
    { lesson: 'divide-and-conquer', why: 'The next lesson in this toolbox.' },
  ],
}
