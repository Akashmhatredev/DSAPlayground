// Lesson 2 of "Monotonic stacks and queues". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'largest-rectangle-in-histogram',
  module: 'monotonic-structures',
  title: 'The largest rectangle in a histogram',
  summary:
    'The largest rectangle under a row of bars is as tall as its own lowest bar; a stack of positions whose heights rise finds where every bar’s rectangle starts and ends, so one walk measures them all in O(n).',

  terms: [
    {
      term: 'histogram',
      meaning: 'A chart of bars standing side by side on one baseline, each bar as tall as the number it stands for. In this lesson every bar is 1 wide and the bars touch.',
    },
  ],

  intro: [
    'In a bar chart, bars stand side by side on one line, each as tall as a number. Suppose the bars touch and each is 1 unit wide. Inside the shape they make, what is the biggest rectangle you can draw that sits on the bottom line and stays under the tops of the bars?',
    'It looks as though every pair of a first bar and a last bar must be tried. They need not be. The stack from the last lesson answers it in one walk along the bars, and the same walk then finds the biggest block of 1s in a grid of 0s and 1s.',
  ],

  why: [
    'A row of n bars has n × (n + 1) ÷ 2 stretches of bars to choose from, and a rectangle over a stretch is only as tall as its lowest bar. Trying every stretch, keeping a running lowest bar as it grows, takes about n × n ÷ 2 steps: about 5,000,000,000 for 100,000 bars.',
    'One idea cuts this down. The largest rectangle is exactly as tall as some bar: the lowest bar it covers. So it is enough to ask, for every bar, how wide a rectangle of exactly its height can be. That width is set by the first lower bar on each side, which is the last lesson’s question turned upside down, and a stack answers it for every bar in one walk.',
  ],

  analogy: [
    'Picture the crowd from the last lesson standing shoulder to shoulder in a row, everyone a different height. Some neighbours want to hold a long, flat banner over their heads. It must stay flat, so it can be no higher than the head of the shortest person under it. A high banner can only be held by a few tall people; a long one has to come down to the shortest person along it.',
    'Ask each person in turn: “If the banner sits exactly at the top of your head, how far can it reach?” It reaches past everyone at least as tall as you, and stops at the first shorter person on each side. Its size is your height times the number of people under it, and the biggest answer is the biggest banner the row can hold.',
    'Finding the first shorter person on each side is the steward’s job from the last lesson, turned round: the notepad now waits for someone shorter, not someone taller.',
  ],

  beginner: [
    'A **histogram** is a chart of bars standing side by side on one baseline, each bar as tall as the number it stands for. Here every bar is 1 wide and the bars touch, so the heights 2, 1, 5, 6, 2, 3 make the shape in the figure.',
    'A rectangle inside it sits on the baseline and stays under the bars, so it is no taller than the lowest bar it covers. 5 tall over the bars 5 and 6 gives 5 × 2 = 10; 2 tall over 5, 6, 2 and 3 gives 2 × 4 = 8.',
    'The largest rectangle always has the height of its own lowest bar, or it could be taller. So try every bar as the lowest one: stretch left and right from it until a lower bar, or the end, stops you.',
    {
      type: 'table',
      caption: 'Each bar stretched to the first lower bar on each side, for the heights 2, 1, 5, 6, 2, 3',
      head: ['Position: height', 'Stretches over positions', 'Area'],
      rows: [
        ['0: 2', '0 to 0 (1 is lower, on the right)', '2 × 1 = 2'],
        ['1: 1', '0 to 5 (nothing is lower)', '1 × 6 = 6'],
        ['2: 5', '2 to 3 (1 on the left, 2 on the right)', '5 × 2 = 10'],
        ['3: 6', '3 to 3 (5 on the left, 2 on the right)', '6 × 1 = 6'],
        ['4: 2', '2 to 5 (1 on the left, the end on the right)', '2 × 4 = 8'],
        ['5: 3', '5 to 5 (2 on the left, the end on the right)', '3 × 1 = 3'],
      ],
    },
    'The largest is 10. Stretching from every bar is correct, but on bars all the same height each stretch runs the whole row: about n × n steps.',
    'The stack does all the stretching in one walk. It holds positions whose heights rise from the bottom to the top. When a bar arrives that is lower than the top bar, the top bar’s stretch ends on the right: the new bar is the first lower bar after it. On the left, the stretch ends just after the position below it on the stack, which is no taller, because the stack rises. So pop it and work out its area at once: height × (i − left − 1), where i is the new position and left the position now on top.',
    'Bars still on the stack at the end never meet a lower bar, so the walk takes one more turn past the end, with a height of 0. That pops and measures them all.',
    {
      type: 'table',
      caption: 'The stack walk on 2, 1, 5, 6, 2, 3. The stack is written bottom to top as positions, with their heights in brackets.',
      head: ['Position: height', 'Popped, and the area worked out', 'Stack afterwards'],
      rows: [
        ['0: 2', 'Nothing. Push 0.', '0 (2)'],
        ['1: 1', 'Pop 0: 2 × 1 = 2.', '1 (1)'],
        ['2: 5', 'Nothing.', '1 (1), 2 (5)'],
        ['3: 6', 'Nothing.', '1 (1), 2 (5), 3 (6)'],
        ['4: 2', 'Pop 3: 6 × 1 = 6. Pop 2, which reaches over positions 2 and 3: 5 × 2 = 10.', '1 (1), 4 (2)'],
        ['5: 3', 'Nothing.', '1 (1), 4 (2), 5 (3)'],
        ['6: 0, past the end', 'Pop 5: 3 × 1 = 3. Pop 4, from position 2 to 5: 2 × 4 = 8. Pop 1, under all six: 1 × 6 = 6.', '6 (0)'],
      ],
    },
    'The largest area is 10 again, and every bar was measured exactly once.',
    {
      type: 'code',
      code: {
        javascript: `function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      const width = i - left - 1
      best = Math.max(best, heights[top] * width)
    }
    stack.push(i)
  }
  return best
}

console.log(largestRectangle([2, 1, 5, 6, 2, 3]))
`,
      },
      caption: 'Prints 10.',
    },
    '`left` is -1 when the stack is empty after the pop: the stretch reaches back to the start. The stretch covers the positions strictly between `left` and `i`, so its width is `i - left - 1`.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the crowd',
      text: 'The stack is the people whose banners can still grow to the right, each at least as tall as the one before. When a shorter person steps in, the taller people on top cannot carry their banners past: each banner is measured and taken down, the tallest first. The person left on top is the one who stopped it on the left.',
    },
  ],

  technical: [
    'What the stack holds: the heights at its positions never go down from the bottom to the top. Equal heights can sit side by side, because only a strictly lower bar pops. Every bar between two neighbouring positions on the stack has been popped and is at least as tall as the upper one.',
    'Why the walls are right. When bar i pops `top`, i is the first bar after `top` that is lower: any lower bar before it would have popped `top` already. Every bar between `left`, the new top, and `top` is at least as tall as `top`. So the rectangle as tall as `top` covers exactly the positions left + 1 to i − 1.',
    'Equal heights. When the later of two equal bars is popped, the position below it is its equal twin, so its width comes out too short. No harm is done: the twin is popped straight after and reaches further left, covering the same rectangle and more. The largest area is still found, but if you need every bar’s true stretch, as in the first exercise, use two walks, one from each end.',
    'A bar of height 0 pops everything taller and is never popped itself: no rectangle with an area above 0 can cross it. `heights[heights.length]` is `undefined`, and `undefined < 5` is false, so the code sets h to 0 itself on the last turn. An empty histogram gives 0, and one bar gives its own height.',
    'The cost: n + 1 pushes and at most n pops, so O(n) time, and up to n + 1 positions on the stack when the bars rise: O(n) memory. Divide and conquer also works: the lowest bar’s rectangle spans everything, and any other lies wholly to its left or to its right. That is about O(n log n) when the lowest bar is near the middle each time, but O(n²) on bars that rise steadily.',
  ],

  figures: [
    {
      figure: 'bar-stretch',
      caption:
        'The histogram 2, 1, 5, 6, 2, 3. The largest rectangle is 5 tall over positions 2 and 3: 5 × 2 = 10. It is stopped on the left by the bar 1 tall and on the right by the bar 2 tall, the first lower bars on each side.',
    },
  ],

  walkthrough: {
    intro: 'The walk on the lesson’s example, printing each rectangle as it is measured.',
    code: {
      javascript: `function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      const width = i - left - 1
      console.log(heights[top] + ' x ' + width + ' = ' + heights[top] * width)
      best = Math.max(best, heights[top] * width)
    }
    stack.push(i)
  }
  return best
}

console.log(largestRectangle([2, 1, 5, 6, 2, 3]))
`,
    },
    steps: [
      { lines: [24], text: 'Call largestRectangle on the six heights and print the area it gives back.' },
      { lines: [1, 3], text: 'The stack of positions starts empty, and best, the largest area so far, at 0.' },
      { lines: [4, 9], text: 'i is 0, a real bar, so h is 2. The stack is empty, so nothing is popped.' },
      { lines: [19], text: 'Push position 0: its stretch has begun.' },
      { lines: [4, 9], text: 'i is 1 and h is 1, lower than 2 at position 0, the top. The while loop runs.' },
      { lines: [10, 15], text: 'Pop position 0. The stack is now empty, so left stays -1, and the width is 1 − (−1) − 1 = 1.' },
      { lines: [16, 17], text: 'Print 2 x 1 = 2. best becomes 2.' },
      { lines: [9, 19], text: 'The stack is empty, so the popping stops. Push position 1.' },
      { lines: [4, 19], text: 'i is 2, then 3: 5 and 6 are not lower than the top, so both are pushed. The stack holds heights 1, 5 and 6, rising.' },
      { lines: [4, 17], text: 'i is 4 and h is 2. It pops position 3 (left 2, width 1: 6 x 1 = 6), then position 2 (left 1, width 2: 5 x 2 = 10). best becomes 10.' },
      { lines: [9, 19], text: '2 is not lower than 1, so position 4 is pushed. At i = 5, 3 is not lower than 2, so it is pushed too.' },
      { lines: [4, 6], text: 'i is 6, one past the end. The test on line 6 fails, so h stays 0.' },
      { lines: [9, 17], text: '0 pops position 5 (3 x 1 = 3), position 4 with left 1 (2 x 4 = 8), and position 1 with left -1 (1 x 6 = 6). best stays 10.' },
      { lines: [19, 21], text: 'Position 6 is pushed, the loop ends, and best, 10, is returned.' },
      { lines: [24], text: 'Print the largest area, 10.' },
    ],
    output: ['2 x 1 = 2', '6 x 1 = 6', '5 x 2 = 10', '3 x 1 = 3', '2 x 4 = 8', '1 x 6 = 6', '10'],
  },

  complexity: {
    time: {
      summary: 'O(n) for n bars: n + 1 positions are pushed, counting the one past the end, and each bar is popped at most once.',
      best: 'There is no lucky histogram: every bar taller than 0 is pushed once and popped once, about 2n steps.',
      average: 'Bars are popped at different moments, but each exactly once: about 2n steps.',
      worst: 'At most n + 1 pushes, n pops and about 2n comparisons, however the heights are arranged.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each position, and the one past the end, is pushed exactly once; a popped position never comes back.',
        'Each pop does a fixed amount of work, a width and an area, and each comparison either pops or ends a turn.',
        'Stretching from every bar instead takes about n × n steps when the bars are all the same height.',
      ],
    },
    space: {
      summary: 'O(n): the stack holds up to n + 1 positions, when the bars rise all the way.',
      growth: 'linear',
      why: [
        'On rising bars nothing is popped until the end, so every position is on the stack at once. Besides it there are only a few numbers.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Finds the largest rectangle in O(n), where trying every stretch takes O(n²).',
      'Each bar is measured once, at the moment both ends of its stretch are known.',
      'The code is short and needs no array besides the stack.',
      'The same walk, once per row, finds the largest rectangle of 1s in a grid.',
    ],
    cons: [
      'The width `i - left - 1` is easy to get wrong by one.',
      'Forgetting the bar of height 0 past the end silently skips every bar still on the stack.',
      'With equal heights some widths come out too short: only the largest area is promised.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the bars left on the stack',
      text: 'If the loop stops at the last bar, the bars still on the stack are never measured. On rising bars nothing is popped at all, and the answer is 0. Run one place past the end with a height of 0.',
      wrong: {
        javascript: `const heights = [1, 2, 3, 4, 5]
const stack = []
let best = 0
for (let i = 0; i < heights.length; i++) {
  while (stack.length > 0 && heights[i] < heights[stack[stack.length - 1]]) {
    const top = stack.pop()
    let left = -1
    if (stack.length > 0) {
      left = stack[stack.length - 1]
    }
    best = Math.max(best, heights[top] * (i - left - 1))
  }
  stack.push(i)
}
console.log(best)
`,
      },
      right: {
        javascript: `const heights = [1, 2, 3, 4, 5]
const stack = []
let best = 0
for (let i = 0; i <= heights.length; i++) {
  let h = 0
  if (i < heights.length) {
    h = heights[i]
  }
  while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
    const top = stack.pop()
    let left = -1
    if (stack.length > 0) {
      left = stack[stack.length - 1]
    }
    best = Math.max(best, heights[top] * (i - left - 1))
  }
  stack.push(i)
}
console.log(best)
`,
      },
    },
    {
      title: 'Measuring the width from the popped bar',
      text: 'The width is not `i - top`. Bars between the new top and the popped bar were popped earlier because they were taller, so the rectangle stretches back over them. In 6, 5, the bar 5 tall reaches back over the 6: 5 × 2 = 10, not 5 × 1.',
      wrong: {
        javascript: `const heights = [6, 5]
const stack = []
let best = 0
for (let i = 0; i <= heights.length; i++) {
  let h = 0
  if (i < heights.length) {
    h = heights[i]
  }
  while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
    const top = stack.pop()
    best = Math.max(best, heights[top] * (i - top))
  }
  stack.push(i)
}
console.log(best)
`,
      },
      right: {
        javascript: `const heights = [6, 5]
const stack = []
let best = 0
for (let i = 0; i <= heights.length; i++) {
  let h = 0
  if (i < heights.length) {
    h = heights[i]
  }
  while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
    const top = stack.pop()
    let left = -1
    if (stack.length > 0) {
      left = stack[stack.length - 1]
    }
    best = Math.max(best, heights[top] * (i - left - 1))
  }
  stack.push(i)
}
console.log(best)
`,
      },
    },
    {
      title: 'Reading the bar past the end',
      text: 'Writing `h = heights[i]` on the extra turn reads `heights[heights.length]`, which is `undefined`. Any comparison with `undefined` is false, so that turn pops nothing. Set h to 0 there yourself.',
    },
  ],

  applications: [
    {
      title: 'The largest block of 1s in a grid',
      text: 'A grid of 0s and 1s, such as free and taken squares on a floor plan, has a largest rectangle made only of 1s. Treat each row as a baseline, with a bar on each square as tall as the run of 1s straight up from it. One walk per row finds the answer in O(rows × columns).',
    },
    {
      title: 'A classic interview problem',
      text: 'The largest rectangle in a histogram is one of the best-known monotonic stack problems in coding interviews, and the grid version is built on it. The slow answer is easy; the fast one needs this lesson’s idea.',
    },
  ],

  interview: [
    {
      id: 'largest-rectangle-in-histogram-code',
      level: 'advanced',
      type: 'coding',
      question:
        'Given the heights of bars that are each 1 wide and stand side by side, return the area of the largest rectangle in the histogram. Write it as a function `largestRectangle(heights)`.',
      expects:
        'The best rectangle is as tall as its lowest bar; then a stack of positions with rising heights, where a lower bar pops and measures each taller one with width i − left − 1, and a height of 0 past the end pops the rest. O(n) time and memory.',
      approach: 'Ask how far a rectangle as tall as each bar can reach, then find both walls for every bar in one walk.',
      steps: [
        'Walk i from 0 to n, using height 0 at i = n.',
        'While the top bar is taller than the current one, pop it and measure height × (i − left − 1), left being the new top or -1.',
        'Keep the largest area, then push i.',
      ],
      code: {
        javascript: `function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      best = Math.max(best, heights[top] * (i - left - 1))
    }
    stack.push(i)
  }
  return best
}

console.log(largestRectangle([2, 1, 5, 6, 2, 3]))
`,
      },
      why: 'Each bar is popped exactly when its first lower bar on the right arrives, and the stack’s rising order puts its left wall just below it, so its widest rectangle is measured once.',
      complexity: { time: 'O(n): each position is pushed once and popped at most once.', space: 'O(n) for the stack.' },
      alternatives: [
        'Fill two arrays with the first lower bar on each side, using the next smaller element walk from each end: O(n) as well.',
        'Divide and conquer around the lowest bar: O(n log n) on typical bars, O(n²) on sorted ones.',
      ],
      hints: ['What decides the height of a rectangle?', 'For a bar used as the lowest, where must its rectangle stop?'],
      run: {
        kind: 'function',
        functionName: 'largestRectangle',
        starter: {
          javascript: `function largestRectangle(heights) {
  // Return the area of the largest rectangle that fits under the bars
  return 0
}
`,
        },
        tests: [
          { args: [[2, 1, 5, 6, 2, 3]], returns: 10 },
          { args: [[]], returns: 0 },
          { args: [[4]], returns: 4 },
          { args: [[3, 3, 3]], returns: 9 },
          { args: [[1, 2, 3, 4, 5]], returns: 9 },
          { args: [[6, 2, 5, 4, 5, 1, 6]], returns: 12 },
        ],
      },
      followUps: ['How would you find the largest rectangle of 1s in a grid?', 'What changes if the bars have different widths?'],
    },
    {
      id: 'largest-rectangle-in-histogram-walls',
      level: 'advanced',
      type: 'concept',
      question: 'When a bar is popped from the stack, why is the new bar its right wall and the position below it on the stack its left wall?',
      expects:
        'The new bar is the first lower bar to its right, or the popped bar would have gone earlier. Every bar between the position below and the popped bar has left the stack, and a bar lower than the popped one could not have, so they are all at least as tall.',
      approach: 'Argue the right side from when the bar was popped, and the left side from the bars missing from the stack.',
      steps: [
        'A bar is popped by the first lower bar to arrive after it, so i is the right wall.',
        'The stack rises, so the position below is no taller than the popped bar.',
        'A bar between them that was lower than the popped bar could only be popped by a still lower bar, so it would still be on the stack. So every bar between them is at least as tall.',
      ],
      why: 'This is what lets each bar be measured once, at the moment it is popped, with no extra searching.',
      alternatives: [],
      hints: ['Could a lower bar have come between the popped bar and i?', 'Why is a bar between left and top no longer on the stack?'],
      followUps: ['What happens when the position below has exactly the same height?', 'Why does the walk need a bar of height 0 at the end?'],
    },
    {
      id: 'largest-rectangle-in-histogram-grid',
      level: 'advanced',
      type: 'scenario',
      question: 'Describe how to find the area of the largest rectangle made only of 1s in a grid of 0s and 1s.',
      expects:
        'A histogram for each row: for each column, the run of 1s straight up from that row, reset to 0 by a 0. Run the largest rectangle walk on each and keep the best. O(rows × columns) time, O(columns) memory.',
      approach: 'Any all-1 rectangle sits on some bottom row. Fix that row and look up.',
      steps: [
        'Keep one height for each column, all 0 to start.',
        'For each row, add 1 to a column’s height where the row has a 1, and set it to 0 where it has a 0.',
        'Run the largest rectangle walk on those heights, and keep the largest area over all the rows.',
      ],
      why: 'Every all-1 rectangle has a bottom row, and on that row it fits under the histogram of runs of 1s.',
      complexity: { time: 'O(rows × columns): updating the heights and one O(columns) walk for each row.', space: 'O(columns) for the heights and the stack.' },
      alternatives: ['For each pair of top and bottom rows, mark the columns that are all 1s between them and find the longest run of marked columns: O(rows² × columns).'],
      hints: ['Every rectangle has a bottom edge on some row.', 'Count the 1s going up from each square of that row.'],
      followUps: ['How would you find the largest square of 1s instead?', 'How much memory does it need if the grid is read one row at a time?'],
    },
  ],

  exercises: [
    {
      id: 'largest-rectangle-in-histogram-widths',
      title: 'How far each bar stretches',
      level: 'intermediate',
      kind: 'function',
      functionName: 'barWidths',
      prompt: [
        'Write `barWidths(heights)` that returns, for each bar, the width of the widest rectangle exactly as tall as that bar: the number of bars between the first lower bar on its left and the first lower bar on its right. A bar stretches past every bar at least as tall as itself.',
      ],
      examples: [
        { input: 'barWidths([2, 1, 5, 6, 2, 3])', output: '[1, 6, 2, 1, 4, 1]', note: 'The bar 2 tall at position 4 stretches over positions 2 to 5.' },
        { input: 'barWidths([3, 3, 3])', output: '[3, 3, 3]' },
      ],
      constraints: ['The list has from 0 to 1,000 bars.', 'Each height is a whole number from 0 to 1,000.'],
      starter: {
        javascript: `function barWidths(heights) {
  const widths = []
  for (let i = 0; i < heights.length; i++) {
    widths.push(1)
  }
  return widths
}
`,
      },
      tests: [
        { args: [[2, 1, 5, 6, 2, 3]], returns: [1, 6, 2, 1, 4, 1] },
        { args: [[]], returns: [] },
        { args: [[7]], returns: [1] },
        { args: [[3, 3, 3]], returns: [3, 3, 3] },
        { args: [[4, 0, 4]], returns: [1, 3, 1] },
        { args: [[2, 4, 2]], returns: [3, 1, 3] },
      ],
      hints: [
        'The slow way: from each bar, step left and then right while the next bar is at least as tall.',
        'The first lower bar on the right is the next smaller element: one walk with a stack finds it for every bar.',
        'A second walk from the right-hand end finds the first lower bar on the left. The width is right − left − 1, using n and -1 when there is none.',
      ],
      solutions: [
        {
          title: 'Stretch both ways from every bar',
          code: {
            javascript: `function barWidths(heights) {
  const widths = []
  for (let i = 0; i < heights.length; i++) {
    let left = i
    while (left > 0 && heights[left - 1] >= heights[i]) {
      left--
    }
    let right = i
    while (right < heights.length - 1 && heights[right + 1] >= heights[i]) {
      right++
    }
    widths.push(right - left + 1)
  }
  return widths
}
`,
          },
          explanation:
            'left and right walk outwards while the next bar is at least as tall. On bars of equal height every stretch runs the whole row.',
          complexity: { time: 'O(n²) at worst.', space: 'O(1) besides the widths.' },
        },
        {
          title: 'Two walks with a stack',
          code: {
            javascript: `function barWidths(heights) {
  const n = heights.length
  const right = []
  const left = []
  for (let i = 0; i < n; i++) {
    right.push(n)
    left.push(-1)
  }
  let stack = []
  for (let i = 0; i < n; i++) {
    while (stack.length > 0 && heights[i] < heights[stack[stack.length - 1]]) {
      right[stack.pop()] = i
    }
    stack.push(i)
  }
  stack = []
  for (let i = n - 1; i >= 0; i--) {
    while (stack.length > 0 && heights[i] < heights[stack[stack.length - 1]]) {
      left[stack.pop()] = i
    }
    stack.push(i)
  }
  const widths = []
  for (let i = 0; i < n; i++) {
    widths.push(right[i] - left[i] - 1)
  }
  return widths
}
`,
          },
          explanation:
            'The first walk is the next smaller element: a lower bar pops every taller bar waiting and becomes its right wall. The second does the same from the right-hand end for the left wall. Only a strictly lower bar pops, so equal bars never stop each other and every width is exact.',
          complexity: { time: 'O(n): two walks, each pushing and popping every position at most once.', space: 'O(n) for the two arrays of walls and the stack.' },
        },
      ],
    },
    {
      id: 'largest-rectangle-in-histogram-ones',
      title: 'The largest block of 1s',
      level: 'advanced',
      kind: 'function',
      functionName: 'largestOnes',
      prompt: [
        'A grid of 0s and 1s is given as a list of rows of the same length. Write `largestOnes(grid)` that returns the area of the largest rectangle made only of 1s, or 0 if there is none.',
        'Turn each row into a histogram, with a bar on each square as tall as the run of 1s straight up from it, and measure each one.',
      ],
      examples: [
        { input: 'largestOnes([[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]])', output: '6', note: 'Rows 1 and 2, columns 2 to 4.' },
        { input: 'largestOnes([[0, 1], [1, 0]])', output: '1' },
      ],
      constraints: ['The grid has from 0 to 50 rows and each row from 1 to 50 squares.', 'Every square is 0 or 1.'],
      starter: {
        javascript: `function largestOnes(grid) {
  // Build a histogram for each row and measure it.
  return 0
}
`,
      },
      tests: [
        { args: [[[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]]], returns: 6 },
        { args: [[]], returns: 0 },
        { args: [[[0]]], returns: 0 },
        { args: [[[1, 1], [1, 1]]], returns: 4 },
        { args: [[[0, 1], [1, 0]]], returns: 1 },
        { args: [[[1], [1], [0], [1]]], returns: 2 },
      ],
      hints: [
        'Keep one height per column. Going down the rows, a 1 adds one to its column’s height and a 0 sets it back to 0.',
        'After each row, the heights are a histogram. Its largest rectangle is the largest block of 1s whose bottom edge is that row.',
        'Write the lesson’s largestRectangle as a helper and call it once per row, keeping the best.',
      ],
      solutions: [
        {
          title: 'One histogram per row, measured with the stack',
          code: {
            javascript: `function largestOnes(grid) {
  if (grid.length === 0) {
    return 0
  }
  const heights = []
  for (let c = 0; c < grid[0].length; c++) {
    heights.push(0)
  }
  let best = 0
  for (const row of grid) {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === 1) {
        heights[c] = heights[c] + 1
      } else {
        heights[c] = 0
      }
    }
    best = Math.max(best, largestRectangle(heights))
  }
  return best
}

function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      best = Math.max(best, heights[top] * (i - left - 1))
    }
    stack.push(i)
  }
  return best
}
`,
          },
          explanation:
            'Every block of 1s has a bottom row, where it fits under that row’s histogram, so measuring every row’s histogram finds it. Each row costs one O(columns) walk.',
          complexity: { time: 'O(rows × columns).', space: 'O(columns) for the heights and the stack.' },
        },
        {
          title: 'One histogram per row, stretching every bar',
          code: {
            javascript: `function largestOnes(grid) {
  if (grid.length === 0) {
    return 0
  }
  const heights = []
  for (let c = 0; c < grid[0].length; c++) {
    heights.push(0)
  }
  let best = 0
  for (const row of grid) {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === 1) {
        heights[c] = heights[c] + 1
      } else {
        heights[c] = 0
      }
    }
    for (let i = 0; i < heights.length; i++) {
      let left = i
      while (left > 0 && heights[left - 1] >= heights[i]) {
        left--
      }
      let right = i
      while (right < heights.length - 1 && heights[right + 1] >= heights[i]) {
        right++
      }
      best = Math.max(best, heights[i] * (right - left + 1))
    }
  }
  return best
}
`,
          },
          explanation:
            'The same histograms, measured by stretching from every bar: easier to write, and fast enough for small grids.',
          complexity: { time: 'O(rows × columns²).', space: 'O(columns).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'histogram',
    input: { heights: [2, 1, 5, 6, 2, 3] },
    intro: 'The lesson’s example, 2, 1, 5, 6, 2, 3. Watch the stack of rising heights: the bar 2 tall at position 4 pops the 6 and then the 5, measuring 6 and then 10, and the turn past the end, with height 0, pops and measures everything left.',
  },

  experiment: {
    visualizer: 'histogram',
    intro: 'Change the heights and run the walk again. Before each run, predict which bars are popped by a real bar and which by the 0 past the end.',
    tasks: [
      'Press "Rising bars" (1, 2, 3, 4, 5). Predict how many bars are popped before the walk reaches the end, and the largest area, then check.',
      'Press "Falling bars" (5, 4, 3, 2, 1). Predict the most positions the stack ever holds at once, then watch the stack.',
      'Press "All the same height" (3, 3, 3, 3). Predict the width worked out for the first bar popped and for the last one, then read the notes.',
      'Press "A gap of 0" (4, 0, 4). Predict whether the 0 is ever popped, and the largest area, then run it.',
    ],
  },

  quiz: [
    {
      id: 'largest-rectangle-in-histogram-quiz-area',
      type: 'choice',
      question: 'What is the area of the largest rectangle in the histogram 2, 4, 4, 1?',
      options: [
        { text: '8', correct: true, why: '4 tall over the two bars of height 4: 4 × 2 = 8. Nothing beats it.' },
        { text: '11', why: '11 is the sum of the bars. A rectangle has a flat top, so it is no taller than its lowest bar.' },
        { text: '6', why: 'That is 2 tall over the first three bars: a real rectangle, but smaller than 4 × 2.' },
        { text: '4', why: 'That is one bar 4 tall, or the bar 1 tall over all four. Two bars of 4 side by side make more.' },
      ],
    },
    {
      id: 'largest-rectangle-in-histogram-quiz-pops',
      type: 'output',
      question: 'This walk prints each rectangle as it measures it. What does it print?',
      code: {
        javascript: `const heights = [2, 4, 3]
const stack = []
let best = 0
for (let i = 0; i <= heights.length; i++) {
  let h = 0
  if (i < heights.length) {
    h = heights[i]
  }
  while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
    const top = stack.pop()
    let left = -1
    if (stack.length > 0) {
      left = stack[stack.length - 1]
    }
    const width = i - left - 1
    console.log(heights[top] + ' x ' + width + ' = ' + heights[top] * width)
    best = Math.max(best, heights[top] * width)
  }
  stack.push(i)
}
console.log(best)
`,
      },
      answer: ['4 x 1 = 4', '3 x 2 = 6', '2 x 3 = 6', '6'],
      why: '3 pops the 4, which is stopped by 2 on the left: width 1. The 0 past the end pops the 3, which reaches back over the 4: width 2. Then it pops the 2, which reaches the start: width 3. The largest is 6.',
    },
    {
      id: 'largest-rectangle-in-histogram-quiz-end',
      type: 'bug',
      question: 'This should print 9 for the rising bars 1, 2, 3, 4, 5. It prints 0. Which line is wrong?',
      code: {
        javascript: `function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i < heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      best = Math.max(best, heights[top] * (i - left - 1))
    }
    stack.push(i)
  }
  return best
}

console.log(largestRectangle([1, 2, 3, 4, 5]))
`,
      },
      line: 4,
      fixed: {
        javascript: `function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      best = Math.max(best, heights[top] * (i - left - 1))
    }
    stack.push(i)
  }
  return best
}

console.log(largestRectangle([1, 2, 3, 4, 5]))
`,
      },
      fixedPrints: ['9'],
      why: 'With `<`, the loop never reaches the extra turn with h = 0. On rising bars no real bar is lower than the one before, so nothing is popped or measured. With `<=`, that turn pops all five, and 3 × 3 = 9 is the largest.',
    },
    {
      id: 'largest-rectangle-in-histogram-quiz-width',
      type: 'blank',
      question: 'Fill in the gap with the width of the popped bar’s rectangle, so that the program prints 10.',
      code: {
        javascript: `function largestRectangle(heights) {
  const stack = []
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    let h = 0
    if (i < heights.length) {
      h = heights[i]
    }
    while (stack.length > 0 && h < heights[stack[stack.length - 1]]) {
      const top = stack.pop()
      let left = -1
      if (stack.length > 0) {
        left = stack[stack.length - 1]
      }
      const width = ___
      best = Math.max(best, heights[top] * width)
    }
    stack.push(i)
  }
  return best
}

console.log(largestRectangle([2, 1, 5, 6, 2, 3]))
`,
      },
      answers: ['i - left - 1', 'i-left-1', 'i - 1 - left'],
      prints: ['10'],
      why: 'The rectangle covers the positions strictly between left and i: i − left − 1 of them. The bar 5 tall is popped at i = 4 with left = 1, so its width is 2, and 5 × 2 = 10.',
    },
    {
      id: 'largest-rectangle-in-histogram-quiz-steps',
      type: 'order',
      question: 'A bar lower than the bar on top of the stack arrives at position i. Put the steps in order.',
      steps: [
        'Pop the position on top of the stack.',
        'Take the position now on top as the left wall, or -1 if the stack is empty.',
        'Work out the area, the popped bar’s height × (i − left − 1), and keep the largest so far.',
        'Repeat while the bar on top is still taller than the new bar, then push i.',
      ],
      why: 'The left wall can only be read once the popped position is gone, the area needs it, and i is pushed last so that the stack still rises.',
    },
    {
      id: 'largest-rectangle-in-histogram-quiz-zero',
      type: 'choice',
      question: 'Why does the walk take one more turn past the last bar, with a height of 0?',
      options: [
        { text: 'So that every bar still on the stack is popped and measured: 0 is lower than all of them.', correct: true, why: 'Bars that never meet a lower bar stay on the stack. A height of 0 ends all their stretches at once.' },
        { text: 'Because `heights[heights.length]` is 0 in JavaScript.', why: 'It is `undefined`, not 0. That is exactly why the code sets h to 0 itself on that turn.' },
        { text: 'To add a rectangle of area 0 to the answers.', why: 'An area of 0 never changes the largest. The point of the turn is what it pops.' },
        { text: 'To leave the stack empty for the next call.', why: 'Each call makes a new stack anyway, and after that turn the stack still holds the extra position.' },
      ],
    },
  ],

  takeaways: [
    'A histogram is a row of bars on one baseline. The largest rectangle under it is exactly as tall as its own lowest bar.',
    'For each bar, the widest rectangle of its height stretches to the first lower bar on each side.',
    'A stack of positions whose heights rise finds both walls at once: the lower bar arriving on the right, and the position below on the stack on the left. The width is i − left − 1.',
    'A bar of height 0 one place past the end pops and measures every bar still waiting.',
    'Each bar is pushed once and popped once: O(n) time and O(n) memory.',
  ],

  related: [
    { lesson: 'monotonic-stack', why: 'The next greater and next smaller element, which give each bar its walls.' },
    { lesson: 'monotonic-queue', why: 'The same idea with a queue, for the largest number in every window.' },
    { lesson: 'merge-sort', why: 'Divide and conquer, the other way to split this problem around its lowest bar.' },
    { lesson: 'two-dimensional-arrays', why: 'Grids of rows and columns, which the block of 1s exercise works on.' },
  ],
}
