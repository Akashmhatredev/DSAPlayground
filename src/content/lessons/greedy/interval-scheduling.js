// Lesson 2 of "Greedy algorithms". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'interval-scheduling',
  module: 'greedy',
  title: 'Interval scheduling: as many meetings as fit',
  summary:
    'To fit the most meetings into one room, sort them by when they end and keep each one that starts once the last kept one has ended; an exchange argument proves that ending first is always safe.',

  terms: [
    {
      term: 'interval',
      meaning: 'A stretch of a line from a start to an end, such as a meeting from 1 o’clock to 3 o’clock, written [1, 3].',
    },
    {
      term: 'interval scheduling',
      meaning: 'The problem of choosing as many intervals as possible from a list so that no two of them overlap, such as fitting the most meetings into one room.',
    },
    {
      term: 'exchange argument',
      meaning: 'A way to prove that a greedy choice is safe: take any best answer, swap one of its choices for the greedy one, and show that the answer is still allowed and still as good.',
    },
  ],

  intro: [
    'Six teams want the same meeting room tomorrow. Their meetings run from 1 to 3, 2 to 5, 4 to 7, 1 to 8, 5 to 9 and 8 to 10 o’clock. The room holds one meeting at a time, and you want to say yes to as many teams as you can.',
    'A greedy algorithm takes the best-looking choice at every step, but here several choices look good: the shortest meeting, the one that starts first, the one that ends first. Only one of them always gives the most meetings. This lesson finds it and, for the first time, proves a greedy algorithm right.',
  ],

  why: [
    'Trying every set of meetings works, but each meeting can be in or out, so n meetings make 2ⁿ sets: 64 for six meetings, and more than a million for twenty. A booking system with a few hundred requests could never finish.',
    'A greedy rule picks one meeting at a time and never reconsiders, so it needs only a sort and one pass. But a rule that merely sounds sensible can be wrong, as the till with coins of 4 and 6 showed. So this lesson does two jobs: find the rule, and prove it right, with a kind of proof you can use again on other greedy algorithms.',
  ],

  analogy: [
    'Picture the room’s booking book. Requests arrive on slips of paper, and you write each meeting you accept into the book in ink. Once a meeting is in the book, it stays: you never phone a team to cancel.',
    'Which slip should you write in first? Not the one that starts first: a long meeting that starts early can fill the whole day. Not the shortest: a short meeting in the middle can block two others. Write in the meeting that hands the room back soonest. Whatever comes next, you are left with as much of the day as possible.',
    'The cashier in the first lesson asked one question each time: which coin pays off the most of what is owed? You ask one question too: which meeting ends first? And like the cashier, who never takes a coin back, you never cross out a meeting once it is in ink.',
  ],

  beginner: [
    'An **interval** is a stretch of a line from a start to an end. A meeting from 1 to 3 o’clock is the interval [1, 3]. Two intervals overlap when they share some time: each one starts before the other ends. A meeting that ends at 3 and one that starts at 3 do not overlap: one team walks out as the next walks in.',
    '**Interval scheduling** is the problem of choosing as many intervals as possible from a list, with no two of them overlapping. Here, that means saying yes to as many meetings as fit in the room.',
    'The greedy rule is: keep the meeting that ends first. In full:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Put the meetings in order of their end, earliest first.',
        'Keep lastEnd, the end of the last meeting kept. At the start nothing is kept, so any start is late enough.',
        'Go through the meetings in order. If a meeting starts at or after lastEnd, keep it and set lastEnd to its end. Otherwise it overlaps a kept meeting: leave it out.',
      ],
    },
    'Here is the rule on the six meetings, put in order of their end.',
    {
      type: 'table',
      caption: 'Keeping the meeting that ends first, on the six meetings',
      head: ['Meeting', 'Starts at or after lastEnd?', 'Then', 'lastEnd afterwards'],
      rows: [
        ['1 to 3', 'yes: nothing is kept yet', 'keep it', '3'],
        ['2 to 5', 'no: 2 is before 3', 'leave it out', '3'],
        ['4 to 7', 'yes: 4 is after 3', 'keep it', '7'],
        ['1 to 8', 'no: 1 is before 7', 'leave it out', '7'],
        ['5 to 9', 'no: 5 is before 7', 'leave it out', '7'],
        ['8 to 10', 'yes: 8 is after 7', 'keep it', '10'],
      ],
    },
    'Three meetings are kept: 1 to 3, 4 to 7 and 8 to 10. Checking all 64 sets of these meetings confirms that no four of them fit together.',
    {
      type: 'code',
      code: {
        javascript: `const meetings = [[4, 7], [1, 3], [8, 10], [2, 5], [5, 9], [1, 8]]
const sorted = meetings.slice().sort((a, b) => a[1] - b[1])
let lastEnd = -Infinity
for (const [start, end] of sorted) {
  if (start >= lastEnd) {
    console.log(start + ' to ' + end)
    lastEnd = end
  }
}
`,
      },
      caption: 'Prints 1 to 3, then 4 to 7, then 8 to 10.',
    },
    '`-Infinity` is less than every number, so the first meeting always passes the test.',
    'Why not one of the other rules? Each fails on a small example:',
    {
      type: 'list',
      items: [
        'Shortest first fails on 1 to 5, 4 to 6 and 5 to 9. The shortest, 4 to 6, overlaps both of the others, so it is kept alone: one meeting. Ending first keeps 1 to 5 and 5 to 9: two.',
        'Starts first fails on 0 to 20, 1 to 2, 3 to 4 and 5 to 6. The meeting that starts first fills the whole day: one meeting. Ending first keeps the three short ones.',
      ],
    },
    'Why is ending first always safe? Take any best answer: as many meetings as can fit together. Call its earliest-ending meeting M, and swap M for the meeting that ends first of all, the one the rule keeps first. That meeting ends no later than M, so every other meeting in the answer still fits after it. The answer still has as many meetings, so it is still a best answer, and it starts with the rule’s choice.',
    'This way of proving is an **exchange argument**: take a best answer, exchange one of its choices for the greedy choice, and show that nothing gets worse. Once the first choice is safe, the same argument works on the meetings that start after it ends, and so on all the way along.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the booking book',
      text: 'Writing in the meeting that ends first never costs you a booking: whatever the best possible book has first, yours is free at least as early. The cashier can trust largest first only for some coins; you can trust ends-first for every list of meetings.',
    },
  ],

  technical: [
    'Overlap, exactly: [s1, e1] and [s2, e2] overlap when s1 < e2 and s2 < e1. When one ends exactly as the other starts, e1 = s2, they do not. That is why the test is `start >= lastEnd`, not `start > lastEnd`.',
    'Ties: when two meetings end together and both last some time, they overlap each other, so only one can be kept, and lastEnd is the same whichever it is. A meeting of no length is different. Sorted by end alone, [20, 20] can come before [19, 20]; keeping it sets lastEnd to 20, and 19 to 20 is then left out. Sorted by end and then by start, 19 to 20 comes first and 20 to 20 still fits after it. So the comparator compares the starts when the ends are equal.',
    'The exchange argument, exactly. Let g be the meeting with the earliest end, and let o1, o2, …, ok be a best answer in order of their end. g ends no later than o1, and o1 ends no later than o2 starts, so g, o2, …, ok has no overlap and k meetings: some best answer begins with g. After keeping g, the meetings still possible are exactly those that start at or after g’s end, and the rule keeps the earliest-ending of those, so the same argument applies again. Step by step, the rule keeps as many meetings as a best answer.',
    'The rule gives one best set, not every best set: only the count is sure to be the largest.',
    'Cost: sorting n meetings costs O(n log n), and the pass after it O(n). The sorted copy and the kept list each hold at most n meetings.',
    'What it does not solve: if meetings have different values, such as different fees, keeping the most meetings is not the same as earning the most, and ending first can be wrong. Fitting every meeting into as few rooms as possible is another problem; a min-heap of the rooms’ end times solves it.',
  ],

  figures: [
    {
      figure: 'ends-first-swap',
      caption:
        'The exchange argument. In a best answer, 2-5, 6-8 and 9-10, swap the first meeting for 1-4, the meeting that ends first of all. It ends no later, so 6-8 still fits after it: still three meetings, and no overlap.',
    },
  ],

  walkthrough: {
    intro: 'The ends-first rule as a function, with a comparator that breaks ties by the start, run on the lesson’s six meetings and then on three meetings that include one of no length.',
    code: {
      javascript: `function mostMeetings(meetings) {
  const sorted = meetings.slice().sort(byEnd)
  const kept = []
  let lastEnd = -Infinity
  for (const [start, end] of sorted) {
    if (start >= lastEnd) {
      kept.push([start, end])
      lastEnd = end
    }
  }
  return kept
}

function byEnd(a, b) {
  if (a[1] !== b[1]) {
    return a[1] - b[1]
  }
  return a[0] - b[0]
}

function show(meetings) {
  const kept = mostMeetings(meetings)
  const parts = []
  for (const [start, end] of kept) {
    parts.push(start + ' to ' + end)
  }
  console.log(kept.length + ': ' + parts.join(', '))
}

show([[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]])
show([[20, 20], [19, 20], [15, 19]])
`,
    },
    steps: [
      { lines: [30], text: 'The first call: the six meetings of the example.' },
      { lines: [21, 22], text: 'show asks mostMeetings for the meetings to keep.' },
      { lines: [1, 2], text: 'mostMeetings copies the list with slice and sorts the copy with byEnd.' },
      { lines: [14, 18], text: 'byEnd compares two meetings by their end, and only when the ends are equal by their start. The order is 1 to 3, 2 to 5, 4 to 7, 1 to 8, 5 to 9, 8 to 10.' },
      { lines: [3, 4], text: 'Nothing is kept yet, and lastEnd is -Infinity, so the first meeting is sure to fit.' },
      { lines: [5, 8], text: '1 to 3 starts at 1, which is at least -Infinity: it is kept, and lastEnd becomes 3.' },
      { lines: [5, 6], text: '2 to 5 starts at 2, before 3: it overlaps 1 to 3, so it is left out.' },
      { lines: [6, 8], text: '4 to 7 starts after 3: kept, lastEnd 7. 1 to 8 and 5 to 9 start before 7 and are left out. 8 to 10 starts after 7: kept, lastEnd 10.' },
      { lines: [11], text: 'Every meeting has been looked at, and three are kept.' },
      { lines: [23, 27], text: 'show turns each kept meeting into text and prints 3: 1 to 3, 4 to 7, 8 to 10.' },
      { lines: [31], text: 'The second call has a meeting of no length, 20 to 20.' },
      { lines: [14, 18], text: 'Two meetings end at 20, so byEnd compares their starts: 19 to 20 goes before 20 to 20.' },
      { lines: [5, 8], text: 'Each meeting starts exactly when the last kept one ends, so all three are kept.' },
      { lines: [27], text: 'It prints 3: 15 to 19, 19 to 20, 20 to 20.' },
    ],
    output: ['3: 1 to 3, 4 to 7, 8 to 10', '3: 15 to 19, 19 to 20, 20 to 20'],
  },

  complexity: {
    time: {
      summary: 'O(n log n) for n meetings: the sort is most of the work, and the pass after it looks at each meeting once.',
      best: 'The meetings arrive already in order of their end. The built-in sort, being adaptive, passes over them once, and the loop looks at each once.',
      average: 'Meetings in no order: about n × log₂ n comparisons to sort them, then n looks.',
      worst: 'The same O(n log n): the sort never takes longer, and the loop always looks at every meeting once.',
      growth: { best: 'linear', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Sorting n meetings takes about n × log₂ n comparisons.',
        'The loop looks at each meeting once, with one comparison and at most one push: n steps.',
        'So the sort decides the growth. Trying every set instead would check 2ⁿ sets.',
      ],
    },
    space: {
      summary: 'The sorted copy and the list of kept meetings, each at most n meetings: O(n).',
      growth: 'linear',
      why: ['slice copies all n meetings before sorting, so the caller’s list is left alone.', 'kept holds every meeting when none overlap. Counting instead of listing needs one number, but the sorted copy is still needed.'],
    },
  },

  prosCons: {
    pros: [
      'Short: one sort and one loop.',
      'Fast: O(n log n), against 2ⁿ sets for trying every one.',
      'Proved right for every list of meetings by the exchange argument.',
      'Each meeting is decided once, as the loop reaches it.',
    ],
    cons: [
      'It counts meetings, not their worth: when meetings earn different fees, the most meetings may not earn the most.',
      'It is for one room: fitting every meeting into as few rooms as possible needs a different method.',
      'It gives one best set, not all of them.',
      'Small slips, such as > instead of >= or sorting by the end alone, quietly lose meetings.',
    ],
  },

  mistakes: [
    {
      title: 'Sorting by the start',
      text: 'Keeping the meeting that starts first sounds fair, but one long meeting that starts early can shut out everything else. Here 0 to 20 is kept and the three short meetings are lost.',
      wrong: {
        javascript: `const meetings = [[0, 20], [1, 2], [3, 4], [5, 6]]
const sorted = meetings.slice().sort((a, b) => a[0] - b[0])
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start >= lastEnd) {
    kept++
    lastEnd = end
  }
}
console.log(kept)
`,
      },
      right: {
        javascript: `const meetings = [[0, 20], [1, 2], [3, 4], [5, 6]]
const sorted = meetings.slice().sort((a, b) => a[1] - b[1])
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start >= lastEnd) {
    kept++
    lastEnd = end
  }
}
console.log(kept)
`,
      },
    },
    {
      title: 'Treating back-to-back meetings as a clash',
      text: 'A meeting that starts exactly when the last kept one ends does not overlap it. Testing with > instead of >= leaves it out, so 1 to 3, 3 to 5 and 5 to 7 give two meetings instead of three.',
      wrong: {
        javascript: `const sorted = [[1, 3], [3, 5], [5, 7]]
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start > lastEnd) {
    kept++
    lastEnd = end
  }
}
console.log(kept)
`,
      },
      right: {
        javascript: `const sorted = [[1, 3], [3, 5], [5, 7]]
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start >= lastEnd) {
    kept++
    lastEnd = end
  }
}
console.log(kept)
`,
      },
    },
    {
      title: 'Sorting by the end alone',
      text: 'Meetings that end together can come in any order. If a meeting of no length, such as 20 to 20, comes before 19 to 20, it is kept first and shuts 19 to 20 out, though both would fit. Compare the starts when the ends are equal.',
    },
  ],

  applications: [
    {
      title: 'Booking one room',
      text: 'A room, a sports court or a recording studio takes one booking at a time. Keeping the booking that ends first fits the most bookings into a day.',
    },
    {
      title: 'Planning a festival day',
      text: 'To see as many films or talks as possible, each at a fixed time, go through them in order of when they end and take each one that starts after the last one you chose has ended.',
    },
    {
      title: 'One machine, jobs at fixed times',
      text: 'A machine that does one job at a time, with jobs that must run at set times, runs the most jobs by the same rule.',
    },
  ],

  interview: [
    {
      id: 'interval-scheduling-which-rule',
      level: 'intermediate',
      type: 'concept',
      question: 'To keep the most meetings with no two overlapping, why sort by end time, and not by start time or by length?',
      expects: 'Starts first fails when one long early meeting covers several short ones; shortest first fails when a short meeting overlaps two that fit together. Ends first never fails, and an exchange argument proves it.',
      approach: 'Break each wrong rule with a small example, then prove the right one by swapping.',
      steps: [
        'Starts first: 0 to 20, 1 to 2, 3 to 4, 5 to 6 keeps one meeting instead of three.',
        'Shortest first: 1 to 5, 4 to 6, 5 to 9 keeps one instead of two.',
        'Ends first frees the room as early as possible, and swapping it into any best answer never lowers the count.',
      ],
      why: 'The meeting that ends first leaves the most room for everything after it.',
      alternatives: [],
      hints: ['Try a very long meeting that starts first.', 'What does a best answer look like if you swap its first meeting?'],
      followUps: ['What if meetings have different values?', 'How many rooms would hold every meeting?'],
    },
    {
      id: 'interval-scheduling-remove',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given a list of meetings [start, end], return the fewest meetings to cancel so that no two of the rest overlap. Meetings that only touch do not overlap. Write it as `fewestToCancel(meetings)`.',
      expects: 'The fewest to cancel is n minus the most that can be kept, so run the ends-first rule and count. O(n log n) time, O(n) memory.',
      approach: 'Turn it round: cancelling the fewest is the same as keeping the most.',
      steps: [
        'Sort a copy of the meetings by end, ties by start.',
        'Count the meetings kept by the ends-first rule.',
        'Return the number of meetings minus that count.',
      ],
      code: {
        javascript: `function byEnd(a, b) {
  if (a[1] !== b[1]) {
    return a[1] - b[1]
  }
  return a[0] - b[0]
}

function fewestToCancel(meetings) {
  const sorted = meetings.slice().sort(byEnd)
  let lastEnd = -Infinity
  let kept = 0
  for (const [start, end] of sorted) {
    if (start >= lastEnd) {
      kept++
      lastEnd = end
    }
  }
  return meetings.length - kept
}

console.log(fewestToCancel([[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]]))
console.log(fewestToCancel([[1, 2], [2, 3]]))
`,
      },
      why: 'Whatever is not kept must be cancelled, and the rule keeps as many as possible, so it cancels as few as possible.',
      complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the sorted copy.' },
      alternatives: ['Sort by start and, when two overlap, cancel the one that ends later; it gives the same count.'],
      hints: ['How is "cancel the fewest" related to "keep the most"?', 'Keep as many as you can by always keeping the meeting that ends first; the answer is all the others.'],
      run: {
        kind: 'function',
        functionName: 'fewestToCancel',
        starter: {
          javascript: `function fewestToCancel(meetings) {
  // Return the fewest meetings to cancel so that none of the rest overlap.
  return 0
}
`,
        },
        tests: [
          { args: [[[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]]], returns: 3 },
          { args: [[[1, 2], [2, 3]]], returns: 0 },
          { args: [[]], returns: 0 },
          { args: [[[1, 5], [1, 5], [1, 5]]], returns: 2 },
          { args: [[[1, 10], [2, 3], [4, 5]]], returns: 1 },
          { args: [[[5, 6]]], returns: 0 },
        ],
      },
      followUps: ['Can you return which meetings to cancel, not just how many?'],
    },
    {
      id: 'interval-scheduling-proof',
      level: 'advanced',
      type: 'concept',
      question: 'Prove that keeping the meeting that ends first, again and again, keeps the most meetings possible.',
      expects:
        'An exchange argument: the earliest-ending meeting can replace the first meeting of any best answer without causing an overlap, so some best answer starts with it. The remaining meetings form a smaller problem of the same kind, so the argument repeats.',
      approach: 'Start from any best answer and turn it into the rule’s answer one swap at a time, never making it smaller.',
      steps: [
        'Let g be the meeting with the earliest end, and o1, o2, …, ok a best answer in order of their end.',
        'g ends no later than o1, which ends no later than o2 starts.',
        'So g, o2, …, ok has no overlap and k meetings: a best answer that starts with g.',
        'The meetings that fit after g are those starting at or after its end; the rule keeps the earliest-ending of them, and the same swap applies.',
        'Repeating, the rule keeps k meetings: as many as a best answer.',
      ],
      why: 'Each swap keeps the answer valid and the same size, and turns it one step closer to the rule’s answer.',
      alternatives: ['Show the rule “stays ahead”: its i-th kept meeting ends no later than the i-th meeting of any best answer.'],
      hints: ['Compare the end of g with the end of the first meeting of a best answer.', 'What is left to solve after g is kept?'],
      followUps: ['Why does the same proof fail for the shortest meeting?'],
    },
  ],

  exercises: [
    {
      id: 'interval-scheduling-count',
      title: 'How many meetings fit?',
      level: 'beginner',
      kind: 'function',
      functionName: 'mostMeetings',
      prompt: [
        'Write `mostMeetings(meetings)`: the largest number of meetings that can be held in one room, with no two overlapping. Each meeting is [start, end]. A meeting that ends at 3 and one that starts at 3 do not overlap.',
      ],
      examples: [
        { input: 'mostMeetings([[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]])', output: '3', note: '1 to 3, 4 to 7 and 8 to 10.' },
        { input: 'mostMeetings([[2, 8], [3, 7], [4, 6]])', output: '1', note: 'Every pair overlaps.' },
      ],
      constraints: ['Up to 15 meetings, each with whole numbers 0 ≤ start ≤ end ≤ 100.', 'A meeting may have no length, such as [20, 20].', 'Do not change the list you are given.'],
      starter: {
        javascript: `function mostMeetings(meetings) {
  return meetings.length
}
`,
      },
      tests: [
        { args: [[[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]]], returns: 3 },
        { args: [[]], returns: 0 },
        { args: [[[5, 9]]], returns: 1 },
        { args: [[[1, 3], [3, 5], [5, 7]]], returns: 3 },
        { args: [[[2, 8], [3, 7], [4, 6]]], returns: 1 },
        { args: [[[20, 20], [19, 20], [15, 19]]], returns: 3 },
      ],
      hints: [
        'Which meeting is always safe to keep first?',
        'Sort a copy by end, and by start when the ends are equal.',
        'Keep a meeting when its start is at or after the end of the last one kept, and count it.',
      ],
      solutions: [
        {
          title: 'Ends first',
          code: {
            javascript: `function mostMeetings(meetings) {
  const sorted = meetings.slice().sort(byEnd)
  let lastEnd = -Infinity
  let kept = 0
  for (const [start, end] of sorted) {
    if (start >= lastEnd) {
      kept++
      lastEnd = end
    }
  }
  return kept
}

function byEnd(a, b) {
  if (a[1] !== b[1]) {
    return a[1] - b[1]
  }
  return a[0] - b[0]
}
`,
          },
          explanation: 'The lesson’s rule, counting the kept meetings. byEnd compares the starts when the ends are equal, which puts 19 to 20 before 20 to 20, so both are kept.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the sorted copy.' },
        },
        {
          title: 'Try every set of meetings',
          code: {
            javascript: `function mostMeetings(meetings) {
  const chosen = []
  function fits(meeting) {
    for (const other of chosen) {
      if (meeting[0] < other[1] && other[0] < meeting[1]) {
        return false
      }
    }
    return true
  }
  function best(index) {
    if (index === meetings.length) {
      return chosen.length
    }
    let most = best(index + 1)
    if (fits(meetings[index])) {
      chosen.push(meetings[index])
      most = Math.max(most, best(index + 1))
      chosen.pop()
    }
    return most
  }
  return best(0)
}
`,
          },
          explanation:
            'The slow, sure way, by backtracking: for each meeting, try leaving it out and, if it overlaps nothing chosen so far, taking it. It checks the greedy answer on short lists, but 15 meetings already make 32,768 sets.',
          complexity: { time: 'O(2ⁿ × n): every set, each checked against the meetings chosen.', space: 'O(n) for the chosen list and the call stack.' },
        },
      ],
    },
    {
      id: 'interval-scheduling-arrows',
      title: 'Fewest arrows',
      level: 'intermediate',
      kind: 'function',
      functionName: 'fewestArrows',
      prompt: [
        'Balloons hang over a number line, each covering a stretch [start, end]. An arrow shot straight up at a point x bursts every balloon with start ≤ x ≤ end, so an arrow at 3 bursts both [1, 3] and [3, 5].',
        'Write `fewestArrows(balloons)`: the fewest arrows that burst every balloon.',
      ],
      examples: [
        { input: 'fewestArrows([[1, 3], [2, 5], [4, 7]])', output: '2', note: 'One arrow at 3 bursts [1, 3] and [2, 5]; one at 7 bursts [4, 7].' },
        { input: 'fewestArrows([[1, 2], [2, 3], [3, 4]])', output: '2' },
      ],
      constraints: ['Up to 20 balloons, each with whole numbers 0 ≤ start ≤ end ≤ 100.', 'No balloons needs no arrows.'],
      starter: {
        javascript: `function fewestArrows(balloons) {
  return balloons.length
}
`,
      },
      tests: [
        { args: [[[1, 3], [2, 5], [4, 7]]], returns: 2 },
        { args: [[]], returns: 0 },
        { args: [[[1, 1]]], returns: 1 },
        { args: [[[1, 2], [2, 3], [3, 4]]], returns: 2 },
        { args: [[[1, 10], [2, 3], [4, 5]]], returns: 2 },
        { args: [[[1, 5], [1, 5], [1, 5]]], returns: 1 },
      ],
      hints: [
        'Some arrow must burst the balloon that ends first. Where should it go?',
        'Shoot it at that balloon’s end: no point inside the balloon bursts more of the others.',
        'Sort by end. Shoot at the end of the first balloon not yet burst, then skip every balloon that starts at or before that point.',
      ],
      solutions: [
        {
          title: 'Shoot at the end that comes first',
          code: {
            javascript: `function fewestArrows(balloons) {
  const sorted = balloons.slice().sort((a, b) => a[1] - b[1])
  let arrows = 0
  let shot = -Infinity
  for (const [start, end] of sorted) {
    if (start > shot) {
      arrows++
      shot = end
    }
  }
  return arrows
}
`,
          },
          explanation:
            'An exchange argument again. Any answer has an arrow somewhere in the balloon that ends first. Move it right, to that balloon’s end: every balloon it burst before reaches at least that far, because no balloon ends sooner, so it still bursts them all. Here touching counts, so the test is start > shot, not >=.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the sorted copy.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'interval-scheduling',
    input: { meetings: [[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]] },
    intro: 'The lesson’s six meetings. Watch them put in order of their end, then each one kept or left out by comparing its start with lastEnd: 1 to 3, 4 to 7 and 8 to 10 are kept.',
  },

  experiment: {
    visualizer: 'interval-scheduling',
    intro: 'Change the meetings and run the ends-first rule again. Before each run, predict which meetings are kept. The result also checks every set, to confirm none larger fits.',
    tasks: [
      'Press "One long meeting first". Predict how many meetings are kept, and whether 0 to 20 is one of them, then run it.',
      'Type 1-5, 4-6, 5-9, where shortest first would keep one meeting. Predict what ends first keeps, then check.',
      'Press "The same end". Three meetings end at 4: predict which of them is kept, then run it.',
      'Press "A meeting of no length". Predict how many of the three meetings are kept, then check the order they are sorted into.',
    ],
  },

  quiz: [
    {
      id: 'interval-scheduling-quiz-first',
      type: 'choice',
      question: 'The meetings are 2 to 6, 1 to 9, 3 to 5 and 5 to 6. Which one does the ends-first rule keep first?',
      options: [
        { text: '3 to 5', correct: true, why: 'It ends at 5, earlier than any other meeting, so it comes first in the sorted order.' },
        { text: '5 to 6', why: 'It is the shortest, but it ends at 6, after 3 to 5. Length is not what the rule looks at.' },
        { text: '1 to 9', why: 'It starts first, but it ends last. Starting first is the rule that fails.' },
        { text: '2 to 6', why: 'It is first in the list, but the list is sorted by end before anything is kept.' },
      ],
    },
    {
      id: 'interval-scheduling-quiz-run',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const meetings = [[3, 9], [1, 4], [5, 6], [2, 7], [6, 8]]
const sorted = meetings.slice().sort((a, b) => a[1] - b[1])
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start >= lastEnd) {
    console.log(start + ' to ' + end)
    kept++
    lastEnd = end
  }
}
console.log('kept ' + kept)
`,
      },
      answer: ['1 to 4', '5 to 6', '6 to 8', 'kept 3'],
      why: 'Sorted by end: 1 to 4, 5 to 6, 2 to 7, 6 to 8, 3 to 9. 1 to 4 is kept; 5 to 6 starts after 4; 2 to 7 starts before 6; 6 to 8 starts just as 5 to 6 ends; 3 to 9 starts before 8.',
    },
    {
      id: 'interval-scheduling-quiz-sort',
      type: 'bug',
      question: 'This should keep 3 meetings, but it prints 1. Which line is wrong?',
      code: {
        javascript: `const meetings = [[0, 20], [1, 2], [3, 4], [5, 6]]
const sorted = meetings.slice().sort((a, b) => a[0] - b[0])
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start >= lastEnd) {
    kept++
    lastEnd = end
  }
}
console.log(kept)
`,
      },
      line: 2,
      fixed: {
        javascript: `const meetings = [[0, 20], [1, 2], [3, 4], [5, 6]]
const sorted = meetings.slice().sort((a, b) => a[1] - b[1])
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start >= lastEnd) {
    kept++
    lastEnd = end
  }
}
console.log(kept)
`,
      },
      fixedPrints: ['3'],
      why: 'a[0] - b[0] sorts by the start, so 0 to 20 is kept first and blocks the other three. Sorting by the end, a[1] - b[1], keeps the three short meetings.',
    },
    {
      id: 'interval-scheduling-quiz-touch',
      type: 'blank',
      question: 'Fill in the gap so that meetings which only touch are both kept, and the program prints 3.',
      code: {
        javascript: `const sorted = [[1, 3], [3, 5], [5, 7]]
let lastEnd = -Infinity
let kept = 0
for (const [start, end] of sorted) {
  if (start ___ lastEnd) {
    kept++
    lastEnd = end
  }
}
console.log(kept)
`,
      },
      answers: ['>='],
      prints: ['3'],
      why: '3 to 5 starts at 3, exactly when 1 to 3 ends, and they do not overlap. >= keeps it; > would leave it out and print 2.',
    },
    {
      id: 'interval-scheduling-quiz-order',
      type: 'order',
      question: 'The meetings are 3 to 9, 1 to 4, 5 to 6 and 2 to 7. Put them in the order the ends-first rule looks at them.',
      steps: ['The meeting from 1 to 4', 'The meeting from 5 to 6', 'The meeting from 2 to 7', 'The meeting from 3 to 9'],
      why: 'The rule sorts by end: 4, then 6, then 7, then 9. Where a meeting starts does not change its place.',
    },
    {
      id: 'interval-scheduling-quiz-why',
      type: 'choice',
      question: 'In the exchange argument, why does swapping a best answer’s first meeting for the meeting that ends first never make the answer worse?',
      options: [
        { text: 'The swapped-in meeting ends no later, so it overlaps nothing that came after the old one, and the count stays the same.', correct: true, why: 'The answer stays allowed and keeps its size, so it is still a best answer.' },
        { text: 'The meeting that ends first is always the shortest meeting.', why: 'Not so: 0 to 2 ends before 3 to 4, but it is longer. Length plays no part.' },
        { text: 'A best answer always contains the meeting that ends first already.', why: 'Not always: 2 to 5, 6 to 8 and 9 to 10 is a best answer without 1 to 4.' },
        { text: 'The meeting that ends first also starts first, so it leaves the room free for longer.', why: 'It may start late. What matters is that it ends early.' },
      ],
    },
  ],

  takeaways: [
    'An interval is a stretch from a start to an end; interval scheduling keeps as many as possible with no two overlapping.',
    'The greedy rule: sort by end, then keep each meeting that starts at or after the end of the last one kept.',
    'Starts first and shortest first both fail on small examples; ends first never does.',
    'An exchange argument proves a greedy choice safe: swap it into any best answer and show nothing gets worse.',
    'It costs O(n log n) for the sort; meetings that only touch do not overlap, and ties are sorted by start.',
  ],

  related: [
    { lesson: 'greedy-intro', why: 'What a greedy algorithm is, and why it needs a proof.' },
    { lesson: 'when-greedy-fails', why: 'What happens when the swap in an exchange argument does make things worse.' },
    { lesson: 'priority-queues', why: 'The min-heap behind the fewest-rooms version of this problem.' },
    { module: 'advanced-patterns', why: 'More problems on stretches of a line, such as merging the ones that overlap.' },
  ],
}
