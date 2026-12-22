// Lesson 3 of "Advanced algorithm patterns". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'line-sweep',
  module: 'advanced-patterns',
  title: 'Line sweep: one pass along the timeline',
  summary:
    'Turn every meeting into a start and an end, sort those points by time, and sweep across them once, keeping count: the most meetings on at once is the number of rooms needed, in O(n log n).',

  terms: [
    {
      term: 'sweep line',
      meaning: 'An imaginary line that moves along a timeline from left to right, stopping only at the moments where something starts or ends, and keeping track of what is going on at each stop.',
    },
  ],

  intro: [
    'The first lesson of this module sorted intervals by their starts and merged the ones that overlap. This lesson adds a new tool to the box that suits a whole family of jobs about time: meetings, bookings, people arriving and leaving. Each interval is broken into two moments, its start and its end, and one pass along the timeline does the rest.',
    'The question it answers is a classic. You are given a day of meetings. How many rooms do you need, so that no two meetings share a room at the same time?',
  ],

  why: [
    'You could look at every minute of the day and count the meetings going on in it. That is slow when the day is long, and it breaks when times are not whole minutes. You could compare every pair of meetings, which takes O(n²) steps and still leaves you to work out how many are on at once.',
    'But the number of meetings going on only changes at two kinds of moment: when a meeting starts, and when one ends. With n meetings there are only 2n such moments, whatever times they are at. Look at just those, in time order, and the answer comes out of one pass.',
  ],

  analogy: [
    'Lay a day’s timetable flat on a table, with every meeting drawn as a bar from its start time to its end time. Now take a ruler from your toolbox, stand it upright at the left edge, and slide it slowly to the right.',
    'At every moment the ruler crosses some bars: those are the meetings going on right then. The number it crosses only changes when the ruler reaches the start of a bar, one more, or the end of a bar, one fewer. So you do not need to watch it move every millimetre. Stop it only at starts and ends, and keep count.',
    'The biggest count you see is the number of rooms you need. Half the skill is recognising the job: a question about what is happening at the same time is a job for a ruler slid across, not for checking every minute.',
  ],

  beginner: [
    'The upright ruler has a name: a **sweep line**. It is an imaginary line that moves along the timeline from left to right, stopping only at the moments where something starts or ends, and keeping track of what is going on at each stop.',
    'To use one, turn each meeting into two points: its start, written [time, 1] because a room is taken, and its end, written [time, -1] because a room is freed. Sort the points by time. Then sweep: add each point’s 1 or -1 to a count of rooms in use, and remember the biggest count.',
    'Take four meetings: 1 to 4, 2 to 5, 7 to 9 and 3 to 8. That makes eight points. Sorted by time, they sweep like this:',
    {
      type: 'table',
      caption: 'Sweeping across the meetings 1-4, 2-5, 7-9 and 3-8',
      head: ['Time', 'What happens', 'Rooms in use', 'Most so far'],
      rows: [
        ['1', '1-4 starts: add 1', '1', '1'],
        ['2', '2-5 starts: add 1', '2', '2'],
        ['3', '3-8 starts: add 1', '3', '3'],
        ['4', '1-4 ends: take 1 away', '2', '3'],
        ['5', '2-5 ends: take 1 away', '1', '3'],
        ['7', '7-9 starts: add 1', '2', '3'],
        ['8', '3-8 ends: take 1 away', '1', '3'],
        ['9', '7-9 ends: take 1 away', '0', '3'],
      ],
    },
    'The most at once is 3, reached at time 3, so three rooms are needed. Notice that 7-9 can use the room 2-5 freed at time 5: the count went down before it went up again.',
    {
      type: 'code',
      code: {
        javascript: `function roomsNeeded(meetings) {
  const points = []
  for (const [start, end] of meetings) {
    if (start < end) {
      points.push([start, 1])
      points.push([end, -1])
    }
  }
  points.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0]
    }
    return a[1] - b[1]
  })
  let rooms = 0
  let most = 0
  for (const [time, change] of points) {
    rooms = rooms + change
    most = Math.max(most, rooms)
  }
  return most
}

console.log(roomsNeeded([[1, 4], [2, 5], [7, 9], [3, 8]]))
`,
      },
      caption: 'Prints 3.',
    },
    'Two details matter. The first is a tie. If one meeting ends at 3 and another starts at 3, can they share a room? Yes: the first is over the moment the second begins. So at the same time, an end must be swept before a start. The comparator does exactly that: when two points have the same time, it compares their changes, and -1 comes before 1. Sweep the start first and you would briefly count both meetings, and ask for one room too many.',
    'The second is a meeting of no length, such as 4 to 4. It is over as soon as it starts, so it never needs a room. The line `if (start < end)` skips it.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the toolbox',
      text: 'The ruler never looks at a quiet stretch of the day. However long the gaps are, and whatever the times are, it stops 2n times for n meetings. That is what makes it the right tool for this job.',
    },
  ],

  technical: [
    'A sweep line suits any problem where the thing you want to know changes only at a list of moments, here starts and ends. The method is always the same: make the points, sort them, and walk through them once, keeping a small amount of information up to date. What you keep depends on the question: a count of rooms in use, a total length covered, or the set of meetings on right now.',
    'Here a meeting from 1 to 4 is on at 1, at 2 and at 3.5, but over at 4: it includes its start and not its end. That is why ends are swept before starts at the same time. If touching meetings must count as overlapping, because both times are included, sweep starts first instead. Choose the tie rule from what the times mean.',
    'The comparator compares times first and, only when they are equal, the changes. Without the tie rule, JavaScript’s sort is stable, so points with equal times keep the order they were pushed in, which is right or wrong by luck: [[3, 5], [1, 3]] would then need 2 rooms instead of 1.',
    'Cost: making the 2n points is one look at each meeting, sorting them is O(n log n), and the sweep is one pass, O(n). So the whole method is O(n log n), however long the day is and however big the times are. Checking every minute would cost one step per minute per meeting.',
    'And that many rooms is always enough. Hand rooms out in start order, each meeting taking any free room. When a meeting starts, no more than that many meetings are on, this one included, so one of the rooms is always free for it.',
    'Two other ways keep the same count. Sort the start times and the end times as two separate lists and walk them with two pointers, taking the smaller next time, and the end on a tie. Or keep the end times of the meetings in progress in a min-heap, and let each new meeting first free every room whose meeting has ended. Both are O(n log n) too.',
  ],

  figures: [
    {
      figure: 'room-sweep',
      caption:
        'The four meetings as bars on a timeline, with the sweep line between times 3 and 4. It crosses three bars, so three rooms are in use; under the timeline, every start is a +1 and every end a −1.',
    },
  ],

  walkthrough: {
    intro: 'The sweep on the lesson’s four meetings, printing the rooms in use at every point, so you can follow the count up and down the timeline.',
    code: {
      javascript: `function roomsNeeded(meetings) {
  const points = []
  for (const [start, end] of meetings) {
    if (start < end) {
      points.push([start, 1])
      points.push([end, -1])
    }
  }
  points.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0]
    }
    return a[1] - b[1]
  })
  let rooms = 0
  let most = 0
  for (const [time, change] of points) {
    rooms = rooms + change
    most = Math.max(most, rooms)
    console.log('time ' + time + ': ' + rooms + ' in use')
  }
  return most
}

const meetings = [[1, 4], [2, 5], [7, 9], [3, 8]]
console.log('rooms needed: ' + roomsNeeded(meetings))
`,
    },
    steps: [
      { lines: [25, 26], text: 'The four meetings, each [start, end], handed to roomsNeeded.' },
      { lines: [1, 3], text: 'An empty list of points, and a loop that takes each meeting apart into its start and its end.' },
      { lines: [4, 6], text: 'Every meeting here lasts some time, so each gives two points: [start, 1] and [end, -1]. Eight points in all.' },
      { lines: [9, 14], text: 'Sort the points by time. Two points at the same time would be put in order of their change, -1 first; here no two share a time.' },
      { lines: [15, 16], text: 'No rooms in use yet, and the most so far is 0.' },
      { lines: [17, 20], text: 'Sweep: each point adds its change to rooms, most keeps the biggest count, and a line is printed. The count climbs to 3 at time 3.' },
      { lines: [17, 20], text: 'At 4 and 5 two meetings end, and the count falls to 1. 7-9 starts in a freed room, then the last two meetings end and the count reaches 0.' },
      { lines: [22], text: 'Hand back the most, 3.' },
      { lines: [26], text: 'Print the number of rooms needed.' },
    ],
    output: ['time 1: 1 in use', 'time 2: 2 in use', 'time 3: 3 in use', 'time 4: 2 in use', 'time 5: 1 in use', 'time 7: 2 in use', 'time 8: 1 in use', 'time 9: 0 in use', 'rooms needed: 3'],
  },

  complexity: {
    time: {
      summary: 'O(n log n) for n meetings: the 2n points are sorted, then swept in one pass.',
      best: 'The meetings come in time order and do not overlap, so the points are made already sorted. The built-in sort, being adaptive, passes over them once, and the sweep is one more pass.',
      average: 'Points in no order: sorting 2n points takes about 2n log₂ 2n comparisons, and the sweep adds 2n steps.',
      worst: 'The same O(n log n): however the meetings overlap, the sort never takes longer, and the sweep is always one pass.',
      growth: { best: 'linear', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Making the points is one look at each meeting: 2n points.',
        'Sorting them costs about 2n log₂ 2n comparisons, which is O(n log n).',
        'The sweep looks at each point once. How big the times are never matters, only how many points there are.',
      ],
    },
    space: {
      summary: 'O(n): two points for each meeting, kept in one list.',
      growth: 'linear',
      why: ['The list of points holds 2n pairs.', 'The sweep itself keeps just two numbers, rooms and most.'],
    },
  },

  prosCons: {
    pros: [
      'One sort and one pass: O(n log n), whatever the times are.',
      'Quiet stretches of time cost nothing; only starts and ends are looked at.',
      'The same shape answers many questions: the most at once, the total time covered, when everyone is free.',
    ],
    cons: [
      'The tie rule must be chosen and coded with care, or touching meetings are counted wrongly.',
      'It needs every meeting up front. Meetings that keep arriving one at a time need a different structure.',
      'Building and sorting 2n points uses O(n) extra memory.',
    ],
  },

  mistakes: [
    {
      title: 'Sweeping a start before an end at the same moment',
      text: 'Sorting by time alone leaves points at the same time in the order they were made. Here the meeting 3-5 was pushed first, so its start is swept before the end of 1-3, and two rooms are counted where one is enough.',
      wrong: {
        javascript: `const points = [[3, 1], [5, -1], [1, 1], [3, -1]]
points.sort((a, b) => a[0] - b[0])
let rooms = 0
let most = 0
for (const [time, change] of points) {
  rooms = rooms + change
  most = Math.max(most, rooms)
}
console.log(most)
`,
      },
      right: {
        javascript: `const points = [[3, 1], [5, -1], [1, 1], [3, -1]]
points.sort((a, b) => {
  if (a[0] !== b[0]) {
    return a[0] - b[0]
  }
  return a[1] - b[1]
})
let rooms = 0
let most = 0
for (const [time, change] of points) {
  rooms = rooms + change
  most = Math.max(most, rooms)
}
console.log(most)
`,
      },
    },
    {
      title: 'Forgetting to sort the points',
      text: 'The points are made meeting by meeting, so they are not in time order. Swept as they are, a later meeting’s start can be counted before an earlier meeting’s end, and the count can even dip below zero. The sweep line only works when it moves one way along the timeline.',
    },
    {
      title: 'Stepping through every minute',
      text: 'A loop over every minute of the day, counting the meetings on in each, does one check per minute per meeting. It gets slower as the day gets longer, and it misses meetings that start at 9.5. The sweep line only stops at the 2n moments where something changes.',
    },
  ],

  applications: [
    {
      title: 'Rooms, gates and vehicles',
      text: 'Any booking system that must know how many of something are needed at once, such as rooms for meetings, gates for flights or cars for rentals, is asking this lesson’s question.',
    },
    {
      title: 'The most people online at once',
      text: 'A website’s log of sign-ins and sign-outs is a list of +1 and −1 points. Sorting them by time and sweeping across them gives the busiest moment, which is what the servers must be ready for.',
    },
    {
      title: 'Crossings in drawings',
      text: 'Geometry programs find where many line segments cross by sweeping a line across the drawing, stopping only where a segment starts, ends or crosses another. The best-known method of this kind is the Bentley–Ottmann algorithm.',
    },
  ],

  interview: [
    {
      id: 'line-sweep-ties',
      level: 'beginner',
      type: 'concept',
      question: 'When sweeping across meetings, why are ends handled before starts at the same time? When would you want the opposite?',
      expects:
        'A meeting includes its start but not its end, so one ending at 3 and one starting at 3 never run together and can share a room. Ends first frees the room before it is taken. If both times are included, so touching meetings do overlap, handle starts first.',
      approach: 'Use the smallest example, 1-3 and 3-5, and sweep it both ways.',
      steps: [
        'Ends first: 1 room at 1, 0 at 3, 1 at 3, 0 at 5. The most is 1.',
        'Starts first: 1, then 2 at time 3, then 1 and 0. The most is 2.',
        'Which is right depends on whether the end time is part of the meeting.',
      ],
      why: 'The sweep counts what is on at each point, so the order of points at the same time decides whether touching meetings are counted together.',
      alternatives: [],
      hints: ['Sweep 1-3 and 3-5 by hand.', 'Is a meeting that ends at 3 still on at 3?'],
      followUps: ['How do you write the tie rule in a comparator?'],
    },
    {
      id: 'line-sweep-rooms',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given meetings as [start, end] pairs, where a meeting is over at its end time, return the fewest rooms needed so that no two meetings share a room at the same time. Write it as a function `roomsNeeded(meetings)`.',
      expects:
        'Make a +1 point at each start and a -1 point at each end, sort by time with ends before starts on a tie, sweep while keeping a running count, and return the biggest count. O(n log n) time, O(n) memory.',
      approach: 'Ask what changes the number of meetings on, and when.',
      steps: [
        'Skip meetings of no length; push [start, 1] and [end, -1] for the rest.',
        'Sort by time, then by change, so -1 comes first on a tie.',
        'Add each change to a count and keep the biggest count.',
      ],
      code: {
        javascript: `function roomsNeeded(meetings) {
  const points = []
  for (const [start, end] of meetings) {
    if (start < end) {
      points.push([start, 1])
      points.push([end, -1])
    }
  }
  points.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0]
    }
    return a[1] - b[1]
  })
  let rooms = 0
  let most = 0
  for (const [time, change] of points) {
    rooms = rooms + change
    most = Math.max(most, rooms)
  }
  return most
}

console.log(roomsNeeded([[0, 30], [5, 10], [15, 20]]))
`,
      },
      why: 'The count after each point is exactly the number of meetings on just after that moment, and the busiest moment always comes right after some start. Handing out rooms in start order never needs more than that many.',
      complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the points.' },
      alternatives: ['Sort starts and ends as two lists and walk them with two pointers.', 'Sort meetings by start and keep the end times of meetings in progress in a min-heap; its size at the end is the answer.'],
      hints: ['When does the number of meetings on change?', 'What should happen when one meeting ends just as another starts?'],
      run: {
        kind: 'function',
        functionName: 'roomsNeeded',
        starter: {
          javascript: `function roomsNeeded(meetings) {
  // Return the fewest rooms so that no two meetings [start, end] share a room at the same time
  return 0
}
`,
        },
        tests: [
          { args: [[[0, 30], [5, 10], [15, 20]]], returns: 2 },
          { args: [[]], returns: 0 },
          { args: [[[1, 3], [3, 5]]], returns: 1 },
          { args: [[[1, 5], [2, 6], [3, 7]]], returns: 3 },
          { args: [[[2, 2], [1, 3]]], returns: 1 },
          { args: [[[0, 10], [0, 10], [10, 20]]], returns: 2 },
        ],
      },
      followUps: ['How would you also say which room each meeting gets?'],
    },
    {
      id: 'line-sweep-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print, and at which time is the most first reached?',
      snippet: {
        javascript: `const meetings = [[0, 5], [1, 2], [2, 3], [4, 6]]
const points = []
for (const [start, end] of meetings) {
  points.push([start, 1])
  points.push([end, -1])
}
points.sort((a, b) => {
  if (a[0] !== b[0]) {
    return a[0] - b[0]
  }
  return a[1] - b[1]
})
let rooms = 0
let most = 0
for (const [time, change] of points) {
  rooms = rooms + change
  most = Math.max(most, rooms)
}
console.log(most)
`,
      },
      expects: 'It prints 2. The counts are 1 at 0, 2 at 1, then 1 and 2 again at 2 (the end of 1-2 is swept first), 1 at 3, 2 at 4, then 1 and 0. The most, 2, is first reached at time 1.',
      approach: 'Sort the eight points on paper, then keep the running count.',
      steps: [
        'Sorted: 0 +1, 1 +1, 2 -1, 2 +1, 3 -1, 4 +1, 5 -1, 6 -1.',
        'Counts: 1, 2, 1, 2, 1, 2, 1, 0.',
        'The biggest is 2, first at time 1, so it prints 2.',
      ],
      why: 'The long meeting 0-5 overlaps each short one in turn, but the short ones never overlap each other, because 1-2 ends as 2-3 starts.',
      alternatives: [],
      hints: ['Write the eight points in sorted order, then keep a running count.', 'Which point comes first at time 2?'],
      followUps: ['What would it print if starts were swept first on a tie?'],
    },
  ],

  exercises: [
    {
      id: 'line-sweep-rooms-needed',
      title: 'How many rooms?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'roomsNeeded',
      prompt: [
        'Write `roomsNeeded(meetings)`: the fewest rooms needed so that no two meetings share a room at the same time. Each meeting is [start, end], and it is over at its end time, so a meeting ending at 3 can hand its room to one starting at 3.',
        'A meeting whose start equals its end never needs a room.',
      ],
      examples: [
        { input: 'roomsNeeded([[1, 4], [2, 5], [7, 9], [3, 8]])', output: '3' },
        { input: 'roomsNeeded([[1, 3], [3, 5], [5, 7]])', output: '1', note: 'Each meeting starts as the one before it ends.' },
      ],
      constraints: ['From 0 to 1,000 meetings.', 'Times are whole numbers from 0 to 1,000, and no meeting ends before it starts.'],
      starter: {
        javascript: `function roomsNeeded(meetings) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [[[1, 4], [2, 5], [7, 9], [3, 8]]], returns: 3 },
        { args: [[]], returns: 0 },
        { args: [[[1, 3], [3, 5], [5, 7]]], returns: 1 },
        { args: [[[2, 6], [3, 7], [4, 8], [5, 9]]], returns: 4 },
        { args: [[[4, 4], [2, 6]]], returns: 1 },
        { args: [[[1, 5], [1, 5], [1, 5]]], returns: 3 },
      ],
      hints: [
        'The count of meetings on only changes at a start or an end.',
        'Make [start, 1] and [end, -1] points, sort them by time, and keep a running count.',
        'On a tie, put -1 first: compare the second items when the times are equal.',
      ],
      solutions: [
        {
          title: 'The sweep line',
          code: {
            javascript: `function roomsNeeded(meetings) {
  const points = []
  for (const [start, end] of meetings) {
    if (start < end) {
      points.push([start, 1])
      points.push([end, -1])
    }
  }
  points.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0]
    }
    return a[1] - b[1]
  })
  let rooms = 0
  let most = 0
  for (const [time, change] of points) {
    rooms = rooms + change
    most = Math.max(most, rooms)
  }
  return most
}
`,
          },
          explanation: 'Every start takes a room and every end frees one. Swept in time order, with ends first on a tie, the running count is the number of meetings on, and its biggest value is the answer.',
          complexity: { time: 'O(n log n).', space: 'O(n).' },
        },
        {
          title: 'Count at every start',
          code: {
            javascript: `function roomsNeeded(meetings) {
  let most = 0
  for (const [start, end] of meetings) {
    if (start === end) {
      continue
    }
    let on = 0
    for (const [otherStart, otherEnd] of meetings) {
      if (otherStart <= start && start < otherEnd) {
        on = on + 1
      }
    }
    most = Math.max(most, on)
  }
  return most
}
`,
          },
          explanation: 'The count only goes up at a start, so the busiest moment is always some meeting’s start. At each start, count the meetings that have begun and not yet ended.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'line-sweep-covered',
      title: 'How long is something on?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'coveredTime',
      prompt: [
        'Write `coveredTime(meetings)`: the total time during which at least one meeting is going on. Time covered by two meetings at once counts only once.',
        'Sweep across the points as before. Between one point and the next, if the count of meetings on is above 0, that stretch of time is covered.',
      ],
      examples: [
        { input: 'coveredTime([[1, 4], [2, 5], [7, 9], [3, 8]])', output: '8', note: 'Something is on from 1 to 9 without a break.' },
        { input: 'coveredTime([[1, 2], [5, 6]])', output: '2' },
      ],
      constraints: ['From 0 to 1,000 meetings.', 'Times are whole numbers from 0 to 1,000, and no meeting ends before it starts.'],
      starter: {
        javascript: `function coveredTime(meetings) {
  let covered = 0
  // Your code here
  return covered
}
`,
      },
      tests: [
        { args: [[[1, 4], [2, 5], [7, 9], [3, 8]]], returns: 8 },
        { args: [[]], returns: 0 },
        { args: [[[3, 3]]], returns: 0 },
        { args: [[[1, 2], [5, 6]]], returns: 2 },
        { args: [[[0, 10], [2, 3]]], returns: 10 },
        { args: [[[5, 8], [1, 2], [6, 7]]], returns: 4 },
      ],
      hints: [
        'Keep the time of the previous point as you sweep.',
        'Before adding a point’s change, if the count is above 0, add the time since the previous point.',
        'Then add the change and remember this point’s time as the previous one.',
      ],
      solutions: [
        {
          title: 'Sweep and add up the busy stretches',
          code: {
            javascript: `function coveredTime(meetings) {
  const points = []
  for (const [start, end] of meetings) {
    if (start < end) {
      points.push([start, 1])
      points.push([end, -1])
    }
  }
  points.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0]
    }
    return a[1] - b[1]
  })
  let on = 0
  let covered = 0
  let previous = 0
  for (const [time, change] of points) {
    if (on > 0) {
      covered = covered + (time - previous)
    }
    on = on + change
    previous = time
  }
  return covered
}
`,
          },
          explanation: 'Between two neighbouring points nothing starts or ends, so the count stays the same. Each stretch with a count above 0 is covered, and adding up those stretches gives the answer, however many meetings overlap.',
          complexity: { time: 'O(n log n).', space: 'O(n).' },
        },
        {
          title: 'Check every unit of time',
          code: {
            javascript: `function coveredTime(meetings) {
  let covered = 0
  for (let t = 0; t < 1000; t++) {
    let busy = false
    for (const [start, end] of meetings) {
      if (start <= t && t < end) {
        busy = true
      }
    }
    if (busy) {
      covered = covered + 1
    }
  }
  return covered
}
`,
          },
          explanation: 'With whole-number times from 0 to 1,000, each stretch from t to t + 1 is covered exactly when some meeting has started by t and not ended by then. It works only because the times are whole numbers and the day is short.',
          complexity: { time: 'O(T × n) for T units of time.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'line-sweep',
    input: { meetings: [[1, 4], [2, 5], [7, 9], [3, 8]] },
    intro: 'The lesson’s four meetings. Watch the sweep line stop at each start and end in time order, and the count of rooms in use go up and down. It peaks at 3, at time 3.',
  },

  experiment: {
    visualizer: 'line-sweep',
    intro: 'Type your own meetings and sweep across them. Before each run, predict the most rooms in use at once and the time it is first reached.',
    tasks: [
      'Press “One ends as the next starts” (1-3, 3-5, 5-7). Predict how many rooms are needed, then check which point is swept first at time 3.',
      'Press “All at once” (2-6, 3-7, 4-8, 5-9). Predict the most rooms in use and the time it is first reached.',
      'Press “A meeting of no length” (4-4 and 2-6). Predict how many points are made, then check.',
      'Go back to the example and change 7-9 to 4-9. Predict whether the answer is still 3, then run it.',
    ],
  },

  quiz: [
    {
      id: 'line-sweep-quiz-touching',
      type: 'choice',
      question: 'Two meetings: 1 to 3 and 3 to 5. A meeting is over at its end time. How many rooms are needed?',
      options: [
        { text: '1', correct: true, why: 'The first meeting is over the moment the second starts, so they can use the same room. The sweep handles the end at 3 before the start at 3.' },
        { text: '2', why: 'That happens if the start at 3 is swept before the end at 3: both meetings are counted for an instant that they do not really share.' },
        { text: '0', why: 'Both meetings last some time, so at least one room is needed.' },
        { text: '3', why: 'Three is a time here, not a count. The count of meetings on never goes above 1.' },
      ],
    },
    {
      id: 'line-sweep-quiz-counts',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const meetings = [[1, 3], [2, 4], [3, 5]]
const points = []
for (const [start, end] of meetings) {
  points.push([start, 1])
  points.push([end, -1])
}
points.sort((a, b) => {
  if (a[0] !== b[0]) {
    return a[0] - b[0]
  }
  return a[1] - b[1]
})
let rooms = 0
let most = 0
const counts = []
for (const [time, change] of points) {
  rooms = rooms + change
  most = Math.max(most, rooms)
  counts.push(rooms)
}
console.log(counts.join(' '))
console.log(most)
`,
      },
      answer: ['1 2 1 2 1 0', '2'],
      why: 'Sorted, the points are 1 +1, 2 +1, 3 -1, 3 +1, 4 -1, 5 -1. At time 3 the end of 1-3 comes before the start of 3-5, so the count dips to 1 and climbs back to 2. It never reaches 3.',
    },
    {
      id: 'line-sweep-quiz-tie',
      type: 'bug',
      question: 'This should print 1: the meeting 1-3 ends just as 3-5 starts. It prints 2. Which line is wrong?',
      code: {
        javascript: `const meetings = [[3, 5], [1, 3]]
const points = []
for (const [start, end] of meetings) {
  points.push([start, 1])
  points.push([end, -1])
}
points.sort((a, b) => {
  if (a[0] !== b[0]) {
    return a[0] - b[0]
  }
  return b[1] - a[1]
})
let rooms = 0
let most = 0
for (const [time, change] of points) {
  rooms = rooms + change
  most = Math.max(most, rooms)
}
console.log(most)
`,
      },
      line: 11,
      fixed: {
        javascript: `const meetings = [[3, 5], [1, 3]]
const points = []
for (const [start, end] of meetings) {
  points.push([start, 1])
  points.push([end, -1])
}
points.sort((a, b) => {
  if (a[0] !== b[0]) {
    return a[0] - b[0]
  }
  return a[1] - b[1]
})
let rooms = 0
let most = 0
for (const [time, change] of points) {
  rooms = rooms + change
  most = Math.max(most, rooms)
}
console.log(most)
`,
      },
      fixedPrints: ['1'],
      why: '`b[1] - a[1]` puts the bigger change first on a tie, so the start (1) is swept before the end (-1) at time 3, and both meetings are counted at once. `a[1] - b[1]` puts -1 first.',
    },
    {
      id: 'line-sweep-quiz-end-point',
      type: 'blank',
      question: 'Fill in the gap so that each end point frees a room, and the program prints 3 for the lesson’s meetings.',
      code: {
        javascript: `const meetings = [[1, 4], [2, 5], [7, 9], [3, 8]]
const points = []
for (const [start, end] of meetings) {
  points.push([start, 1])
  points.push([end, ___])
}
points.sort((a, b) => {
  if (a[0] !== b[0]) {
    return a[0] - b[0]
  }
  return a[1] - b[1]
})
let rooms = 0
let most = 0
for (const [time, change] of points) {
  rooms = rooms + change
  most = Math.max(most, rooms)
}
console.log(most)
`,
      },
      answers: ['-1'],
      prints: ['3'],
      why: 'An end frees one room, so its change is -1. With 1 instead, the count would only ever grow, and every meeting would get a room of its own: 4.',
    },
    {
      id: 'line-sweep-quiz-steps',
      type: 'order',
      question: 'Put the steps of finding how many rooms a set of meetings needs in order.',
      steps: [
        'Turn each meeting into a start point, +1, and an end point, −1.',
        'Sort the points by time, with ends before starts at the same time.',
        'Set the rooms in use and the most so far to 0.',
        'Sweep: add each point’s change to the rooms in use, and keep the most so far.',
        'Give back the most so far.',
      ],
      why: 'The points must exist before they are sorted, and be sorted before the sweep, which moves one way along the timeline. The answer is only known once every point has been swept.',
    },
    {
      id: 'line-sweep-quiz-cost',
      type: 'choice',
      question: 'The sweep looks at each of the 2n points once. Why is the whole method O(n log n) and not O(n)?',
      options: [
        { text: 'Because the points must be sorted by time first, and sorting 2n points costs O(n log n).', correct: true, why: 'The sweep itself is one pass, O(n); the sort before it is the bigger cost.' },
        { text: 'Because the sweep stops at every minute of the day.', why: 'It stops only at the 2n points. The length of the day never matters.' },
        { text: 'Because each point is compared with every other point.', why: 'That would be O(n²). Each point is only added to the running count once.' },
        { text: 'Because Math.max takes log n steps.', why: 'Math.max of two numbers takes one step.' },
      ],
    },
  ],

  takeaways: [
    'A sweep line moves along the timeline and stops only where something starts or ends.',
    'Turn each meeting into [start, +1] and [end, −1], sort the points by time, and keep a running count.',
    'At the same time, sweep ends before starts, so a meeting ending at 3 frees its room for one starting at 3.',
    'The most rooms in use at once is the number of rooms needed.',
    'It costs O(n log n) for the sort, then one pass, however long the day and whatever the times.',
  ],

  related: [
    { lesson: 'merge-intervals', why: 'Intervals sorted by start and joined where they overlap.' },
    { lesson: 'interval-scheduling', why: 'Choosing the most meetings for one room, instead of rooms for every meeting.' },
    { lesson: 'prefix-sums-intro', why: 'A running total of changes, which is what the sweep keeps.' },
    { lesson: 'priority-queues', why: 'A min-heap of end times, another way to count the rooms.' },
  ],
}
