// Lesson 3 of "Greedy algorithms". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'jump-game',
  module: 'greedy',
  title: 'The jump game: how far can you reach?',
  summary:
    'In the jump game each place says how far you may jump from it; keeping the farthest place reachable so far answers "can you reach the end?" in one pass, and a loop invariant shows why.',

  terms: [
    {
      term: 'loop invariant',
      meaning: 'A statement about a loop’s variables that is true before the loop starts and stays true after every turn of the loop, so that it is still true when the loop ends.',
    },
  ],

  intro: [
    'A row of stepping stones crosses a stream. Each stone has a number painted on it: from that stone you may jump forward by up to that many stones. You start on the first stone. Can you reach the last one?',
    'Written as a list, the stones [2, 3, 1, 1, 4] say: from the first stone you may jump 1 or 2 stones, from the second up to 3, and so on. This lesson answers the question with one walk along the row and one number, and it brings in a tool for being sure that a loop gives the right answer.',
  ],

  why: [
    'There are many routes across. From every stone you can choose a jump of 1, 2 or more, and each choice leads to more choices, so the routes branch like a tree of calls. Trying them all is backtracking, and the time can double with every stone.',
    'But the question is not which route to take, only whether some route gets to the end. That has a greedy answer in one pass. And because there is no swap to make here, this lesson shows a second way to prove a greedy algorithm right: a statement that the loop keeps true at every turn.',
  ],

  analogy: [
    'The cashier at the till keeps one number in their head: how much is still owed. They do not remember which coins came before; that one number is enough to carry on.',
    'Crossing the stones, you need one number too. Walk along the row, one stone at a time, carrying a piece of chalk. Keep a chalk mark on the farthest stone you know you can reach. Standing on each stone, read its number: if it lets you reach beyond the mark, move the mark further on.',
    'If you ever come to a stone beyond the mark, no stone behind you could get you there, so you are stuck. If you walk the whole row without that happening, you can cross. You never chose a route, and you never needed to.',
  ],

  beginner: [
    'Here are the rules exactly. You get a list, `jumps`. You start at position 0. From position i you may jump forward by any number of places from 1 up to `jumps[i]`. A 0 means you cannot jump from there at all. Can you get to the last position?',
    'For [2, 3, 1, 1, 4] the answer is yes: jump 1 place from position 0 to position 1, then 3 places to position 4, the last.',
    'The greedy idea is not to choose a route at all. Walk through the positions in order, and keep one number, `farthest`: the farthest position some route can reach so far. At each position i:',
    {
      type: 'list',
      ordered: true,
      items: [
        'If i is past farthest, no route gets to i: you are stuck, and the answer is false.',
        'Otherwise i can be reached, and from i you can get as far as i + jumps[i]. If that is past farthest, it becomes the new farthest.',
        'If the walk gets through every position without being stuck, the answer is true.',
      ],
    },
    {
      type: 'table',
      caption: 'Keeping the farthest place, on [2, 3, 1, 1, 4]',
      head: ['Position i', 'jumps[i]', 'i + jumps[i]', 'farthest afterwards'],
      rows: [
        ['0', '2', '2', '2'],
        ['1', '3', '4', '4'],
        ['2', '1', '3', '4'],
        ['3', '1', '4', '4'],
        ['4', '4', '8', '8'],
      ],
    },
    'Every position is at or before farthest when the walk reaches it, so the answer is true.',
    'Now [3, 2, 1, 0, 4]. Positions 0, 1 and 2 can each reach position 3 and no further, and position 3 holds a 0. farthest stays at 3, the walk comes to position 4, which is past 3, and the answer is false. No jump gets past the 0 at position 3: it is a trap.',
    {
      type: 'code',
      code: {
        javascript: `function canReachEnd(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) {
      return false
    }
    farthest = Math.max(farthest, i + jumps[i])
  }
  return true
}

console.log(canReachEnd([2, 3, 1, 1, 4]))
console.log(canReachEnd([3, 2, 1, 0, 4]))
`,
      },
      caption: 'Prints true, then false.',
    },
    'Why trust it? Because one statement stays true the whole time: every position from 0 up to farthest can be reached. A statement like this, true before a loop starts and still true after every turn of the loop, is a **loop invariant**. Check it for this loop:',
    {
      type: 'list',
      items: [
        'Before the loop: farthest is 0, and position 0 can be reached, because you start there.',
        'During a turn: i is at or before farthest, so i can be reached, and from i one more jump gets to every position up to i + jumps[i]. So everything up to the new farthest can be reached, and the statement is still true.',
        'After the loop: the last position was at or before farthest when the walk reached it, so it can be reached.',
      ],
    },
    'The false answer needs one more fact. farthest is the largest reach, position plus jump, of all the positions before i. If i is past it, no earlier position jumps that far, and no later position can help, because jumps only go forward. So i can never be reached, and neither can anything after it.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the stones',
      text: 'The chalk mark is the loop invariant: every stone up to the mark can be reached. Each stone you stand on can only move the mark further, never back, just as what the cashier owes only ever goes down. A stone beyond the mark is out of reach for good.',
    },
  ],

  technical: [
    'The exact problem: positions 0 to n − 1, each `jumps[i]` a whole number of 0 or more; from i you may move to any position from i + 1 to i + `jumps[i]`. Can position n − 1 be reached from position 0?',
    'The loop invariant in full has two halves, both true at the start of every turn: every position from 0 to farthest can be reached, and farthest is the largest j + jumps[j] over every position j before i (0 before the first turn). The first half gives the answer true. The second gives false: if i > farthest, every route to i or beyond would need a jump from some j < i to a place at least i, and none reaches that far.',
    'Any loop invariant is checked the same way, in three parts: it is true before the first turn; if it is true at the start of a turn, it is still true at the end; and when the loop stops, it says what you want. These checks work for any loop, greedy or not.',
    'One pass is enough because jumps only go forward: every way into position i comes from a position before i, and by the time the loop reaches i, all of those have been looked at.',
    {
      type: 'list',
      items: [
        'One position, [0]: you start on the last position, and the answer is true.',
        'A 0 at the start of a longer list, such as [0, 2, 3]: farthest stays 0, position 1 is past it, and the answer is false after two looks.',
        'A 0 you can jump over, such as [2, 0, 1, 0]: position 0 reaches 2, so the 0 at position 1 does no harm. A 0 on the last position never matters: you have arrived.',
        'A jump past the end, such as 4 + 4 = 8 in the example, is fine: farthest is just a number, and may be bigger than n − 1.',
      ],
    },
    'Stopping early: once farthest ≥ n − 1, the answer is true, and the loop can return at once. The answers do not change; only the work does.',
    'The greedy choice is to keep the largest reach seen so far, and never reconsider it. A different rule that sounds just as greedy, always making the longest jump, is wrong: in [2, 3, 0, 1, 4] the longest jump from position 0 lands on the 0, while jumping 1 place and then 3 crosses.',
    'Against trying every route: a search that tries every jump from every position can take exponential time. Remembering the positions already explored in a Set brings it down to O(n × k) for jumps of up to k, with O(n) memory. The greedy pass is O(n) time and O(1) memory.',
  ],

  figures: [
    {
      figure: 'farthest-reach',
      caption:
        'Two jump games. In [2, 3, 1, 1, 4] the reach grows to cover every position: true. In [3, 2, 1, 0, 4] the farthest jumps from positions 0, 1 and 2 all end at position 3, which holds a 0, so the reach stops at 3 and position 4 is never reached: false.',
    },
  ],

  walkthrough: {
    intro: 'canReachEnd with a line printed after every turn, so you can follow farthest, run on the example that can be crossed and on the one that is stuck at a 0.',
    code: {
      javascript: `function canReachEnd(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) {
      console.log('stuck: position ' + i + ' is past ' + farthest)
      return false
    }
    farthest = Math.max(farthest, i + jumps[i])
    console.log('at ' + i + ', farthest ' + farthest)
  }
  return true
}

console.log(canReachEnd([2, 3, 1, 1, 4]))
console.log(canReachEnd([3, 2, 1, 0, 4]))
`,
    },
    steps: [
      { lines: [14], text: 'The first call, on the lesson’s example [2, 3, 1, 1, 4].' },
      { lines: [1, 2], text: 'You start at position 0, so farthest starts at 0. The loop invariant holds: position 0 can be reached.' },
      { lines: [3, 4], text: 'i is 0, which is not past farthest, so position 0 can be reached.' },
      { lines: [8, 9], text: 'From 0 you can get to 0 + 2 = 2, which is past 0: farthest becomes 2, and the line is printed.' },
      { lines: [3, 9], text: 'i is 1, not past 2, and 1 + 3 = 4: farthest becomes 4. For i = 2 and 3, 2 + 1 and 3 + 1 are not past 4, so farthest stays 4.' },
      { lines: [3, 9], text: 'i is 4, not past 4, and 4 + 4 = 8, past the end of the list, which is fine.' },
      { lines: [11], text: 'The loop has looked at every position without being stuck: the function gives back true.' },
      { lines: [14], text: 'The first console.log prints true.' },
      { lines: [15], text: 'The second call, on [3, 2, 1, 0, 4].' },
      { lines: [3, 9], text: 'Position 0 reaches 3. Positions 1, 2 and 3 reach 3, 3 and 3 + 0 = 3: farthest stays 3.' },
      { lines: [3, 6], text: 'i is 4, past farthest, 3. No position before it jumps this far: print the stuck line and give back false.' },
      { lines: [15], text: 'The second console.log prints false.' },
    ],
    output: [
      'at 0, farthest 2',
      'at 1, farthest 4',
      'at 2, farthest 4',
      'at 3, farthest 4',
      'at 4, farthest 8',
      'true',
      'at 0, farthest 3',
      'at 1, farthest 3',
      'at 2, farthest 3',
      'at 3, farthest 3',
      'stuck: position 4 is past 3',
      'false',
    ],
  },

  complexity: {
    time: {
      summary: 'O(n) for n positions: one look at each, and the walk stops early at a position that cannot be reached.',
      best: 'A 0 at the start, such as [0, 4, 4, 4]: position 1 is past farthest, so the walk stops after two looks, however long the list.',
      average: 'The walk goes some way along before it is stuck or reaches the end: a number of looks in step with n.',
      worst: 'The end can be reached, so every one of the n positions is looked at once.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each turn of the loop does one comparison, one addition and one Math.max: a fixed amount of work.',
        'There is at most one turn for each of the n positions, and the loop never goes back.',
        'Trying every route instead can take exponential time.',
      ],
    },
    space: {
      summary: 'Two numbers, farthest and i, however long the list is: O(1).',
      growth: 'constant',
      why: ['No list is built: the loop only reads jumps.', 'A search that remembers the positions it has explored needs a Set of up to n positions instead.'],
    },
  },

  prosCons: {
    pros: [
      'One pass and one number: O(n) time and O(1) memory.',
      'It never picks a route, so it can never pick a wrong one.',
      'The loop invariant makes it easy to see that it is right.',
      'It stops as soon as a position is found to be out of reach.',
    ],
    cons: [
      'It says whether the end can be reached, not which jumps to make.',
      'It relies on jumps only going forward; jumps that can also go back need a search such as breadth-first search.',
      'Asking for the fewest jumps needs a different loop.',
    ],
  },

  mistakes: [
    {
      title: 'Always making the longest jump',
      text: 'It sounds greedy, but it is the wrong greedy choice. In [2, 3, 0, 1, 4] the longest jump from position 0 lands on the 0 and is stuck, while 1 place and then 3 places crosses. Keep the farthest reach instead of following one route.',
      wrong: {
        javascript: `const jumps = [2, 3, 0, 1, 4]
let i = 0
let stuck = false
while (i < jumps.length - 1 && !stuck) {
  if (jumps[i] === 0) {
    stuck = true
  } else {
    i = i + jumps[i]
  }
}
console.log(!stuck)
`,
      },
      right: {
        javascript: `const jumps = [2, 3, 0, 1, 4]
let farthest = 0
let answer = true
for (let i = 0; i < jumps.length; i++) {
  if (i > farthest) {
    answer = false
    break
  }
  farthest = Math.max(farthest, i + jumps[i])
}
console.log(answer)
`,
      },
    },
    {
      title: 'Moving farthest before the check',
      text: 'The check must come first. A position that cannot be reached must not move farthest, or the invariant breaks: in [0, 2, 3], position 1 cannot be reached, but updating first lets its 2 push farthest to 3, and the answer comes out true.',
      wrong: {
        javascript: `const jumps = [0, 2, 3]
let farthest = 0
let answer = true
for (let i = 0; i < jumps.length; i++) {
  farthest = Math.max(farthest, i + jumps[i])
  if (i > farthest) {
    answer = false
    break
  }
}
console.log(answer)
`,
      },
      right: {
        javascript: `const jumps = [0, 2, 3]
let farthest = 0
let answer = true
for (let i = 0; i < jumps.length; i++) {
  if (i > farthest) {
    answer = false
    break
  }
  farthest = Math.max(farthest, i + jumps[i])
}
console.log(answer)
`,
      },
    },
    {
      title: 'Comparing farthest with the length',
      text: 'The last position is n − 1, not n. Ending with a check such as `farthest >= jumps.length` says false for [2, 0, 0], although position 2, the last, is one jump away. Compare with `jumps.length - 1`.',
    },
  ],

  applications: [
    {
      title: 'Fuel stops on a long road',
      text: 'Petrol stations stand along a straight road, and a full tank at each lets you drive a certain number of stations further. Whether you can reach the last station is the jump game, with stations for positions.',
    },
    {
      title: 'Passing a message along a line',
      text: 'Towers in a row can each send a message to towers up to a certain number of places ahead. One pass tells you whether a message from the first tower reaches the last.',
    },
    {
      title: 'Checking that a level can be finished',
      text: 'In a game level made of platforms in a row, where each platform lets the player jump a certain distance, the same pass checks that the level can be finished.',
    },
  ],

  interview: [
    {
      id: 'jump-game-invariant',
      level: 'intermediate',
      type: 'concept',
      question: 'What is the loop invariant of the farthest-reach solution, and how does it prove both the true and the false answers?',
      expects:
        'At the start of each turn, every position from 0 to farthest can be reached, and farthest is the largest j + jumps[j] for j < i. If the loop finishes, the last position was within farthest, so it can be reached. If i > farthest, no earlier position reaches i, and jumps only go forward, so i and everything after it are out of reach.',
      approach: 'State the invariant, then check it before the loop, across one turn, and when the loop stops.',
      steps: [
        'Before the loop, farthest is 0 and position 0 is the start.',
        'In a turn with i ≤ farthest, i is reachable and one jump covers up to i + jumps[i], so the new farthest is still fully reachable.',
        'If the loop ends, the last position was at most farthest: true.',
        'If i > farthest, every earlier position jumps short of i, so nothing at or after i can be reached: false.',
      ],
      why: 'Jumps only go forward, so the positions before i are the only ways into i, and farthest summarises all of them.',
      alternatives: ['Prove it by comparing with a search: the set of positions the search reaches is exactly 0 to farthest.'],
      hints: ['What does farthest promise about the positions before it?', 'Why can a position after i not help you reach i?'],
      followUps: ['How would you return the fewest jumps?', 'What if some jumps could go backwards?'],
    },
    {
      id: 'jump-game-fewest',
      level: 'advanced',
      type: 'coding',
      question: 'The end of the list can be reached. Return the fewest jumps needed to reach it. Write it as `fewestJumps(jumps)`.',
      expects:
        'A greedy pass in layers: the positions reachable with j jumps form a stretch ending at end; while walking through it, keep the farthest reach; when i reaches end, one more jump is needed and the next stretch ends at farthest. O(n) time, O(1) memory.',
      approach: 'Think of breadth-first search on positions: the first layer is what one jump reaches, the next is what one more jump reaches.',
      steps: [
        'Keep count = 0, end = 0 (the end of the stretch reachable with count jumps) and farthest = 0.',
        'For each i before the last position, set farthest = Math.max(farthest, i + jumps[i]).',
        'When i reaches end, the stretch is used up: count one more jump and set end = farthest.',
        'Return count.',
      ],
      code: {
        javascript: `function fewestJumps(jumps) {
  let count = 0
  let end = 0
  let farthest = 0
  for (let i = 0; i < jumps.length - 1; i++) {
    farthest = Math.max(farthest, i + jumps[i])
    if (i === end) {
      count++
      end = farthest
    }
  }
  return count
}

console.log(fewestJumps([2, 3, 1, 1, 4]))
console.log(fewestJumps([1, 1, 1, 1]))
console.log(fewestJumps([0]))
`,
      },
      why: 'Every position up to end can be reached in count jumps and none past it, so when the walk passes end, one more jump is needed, and the best that jump can do is farthest.',
      complexity: { time: 'O(n): one look at each position.', space: 'O(1): three numbers.' },
      alternatives: ['A breadth-first search over positions, with a queue and a Set: O(n × k) for jumps up to k.'],
      hints: ['Which positions can be reached with exactly one jump?', 'When must you take another jump?'],
      run: {
        kind: 'function',
        functionName: 'fewestJumps',
        starter: {
          javascript: `function fewestJumps(jumps) {
  // Return the fewest jumps from position 0 to the last position.
  return 0
}
`,
        },
        tests: [
          { args: [[2, 3, 1, 1, 4]], returns: 2 },
          { args: [[1, 1, 1, 1]], returns: 3 },
          { args: [[0]], returns: 0 },
          { args: [[2, 1]], returns: 1 },
          { args: [[3, 2, 1]], returns: 1 },
          { args: [[1, 2, 1, 1, 1]], returns: 3 },
          { args: [[5, 9, 3, 2, 1, 0, 2, 3, 3, 1, 0, 0]], returns: 3 },
        ],
      },
      followUps: ['Can you also return the positions you land on?'],
    },
    {
      id: 'jump-game-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const jumps = [1, 2, 0, 1]
let farthest = 0
for (let i = 0; i < jumps.length; i++) {
  if (i > farthest) {
    console.log('stuck at ' + i)
    break
  }
  farthest = Math.max(farthest, i + jumps[i])
  console.log(farthest)
}
`,
      },
      expects: 'It prints 1, 3, 3 and 4. The 0 at position 2 is harmless, because position 1 already reaches 3.',
      approach: 'Make a small table of i, i + jumps[i] and farthest.',
      steps: ['i = 0: 0 + 1 = 1, farthest 1.', 'i = 1: 1 + 2 = 3, farthest 3.', 'i = 2: 2 + 0 = 2, farthest stays 3.', 'i = 3: 3 + 1 = 4, farthest 4. No position was past farthest.'],
      why: 'farthest only grows, and each position is checked against it before it is used.',
      alternatives: [],
      hints: ['Is position 2 past farthest when the loop reaches it?', 'Keep a table: at each position, farthest becomes the bigger of its old value and i + jumps[i], and then it is printed.'],
      followUps: ['What would it print for [1, 0, 2, 1]?'],
    },
  ],

  exercises: [
    {
      id: 'jump-game-can-reach',
      title: 'Can you reach the end?',
      level: 'beginner',
      kind: 'function',
      functionName: 'canReachEnd',
      prompt: [
        'Write `canReachEnd(jumps)`. You start at position 0, and from position i you may jump forward by 1 up to `jumps[i]` places. Return true if you can reach the last position, and false if not.',
      ],
      examples: [
        { input: 'canReachEnd([2, 3, 1, 1, 4])', output: 'true' },
        { input: 'canReachEnd([3, 2, 1, 0, 4])', output: 'false', note: 'Every route lands on the 0 at position 3.' },
      ],
      constraints: ['The list has 1 to 1000 numbers.', 'Each number is a whole number from 0 to 100.'],
      starter: {
        javascript: `function canReachEnd(jumps) {
  return true
}
`,
      },
      tests: [
        { args: [[2, 3, 1, 1, 4]], returns: true },
        { args: [[3, 2, 1, 0, 4]], returns: false },
        { args: [[0]], returns: true },
        { args: [[0, 2, 3]], returns: false },
        { args: [[2, 0, 0]], returns: true },
        { args: [[1, 1, 0, 1]], returns: false },
      ],
      hints: [
        'You do not need to choose a route. What single number can you keep as you walk along?',
        'Keep farthest, the farthest position reachable so far. If a position is past it, you are stuck.',
        'Check i > farthest first, then update farthest with i + jumps[i].',
      ],
      solutions: [
        {
          title: 'Keep the farthest reach',
          code: {
            javascript: `function canReachEnd(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) {
      return false
    }
    farthest = Math.max(farthest, i + jumps[i])
  }
  return true
}
`,
          },
          explanation: 'The lesson’s loop. Its invariant, every position up to farthest can be reached, makes true right; and when a position is past farthest, nothing before it reaches it, which makes false right.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Mark every position you can reach',
          code: {
            javascript: `function canReachEnd(jumps) {
  const reach = []
  for (let i = 0; i < jumps.length; i++) {
    reach.push(false)
  }
  reach[0] = true
  for (let i = 0; i < jumps.length; i++) {
    if (reach[i]) {
      for (let step = 1; step <= jumps[i] && i + step < jumps.length; step++) {
        reach[i + step] = true
      }
    }
  }
  return reach[jumps.length - 1]
}
`,
          },
          explanation:
            'A slower, more direct way: a list of true and false, one for each position. Each reachable position marks every position its jump can land on. It does more work, one mark per possible jump, but it is easy to believe, and good for checking the greedy pass.',
          complexity: { time: 'O(n × k) for jumps of up to k.', space: 'O(n) for the list of marks.' },
        },
      ],
    },
    {
      id: 'jump-game-farthest',
      title: 'How far can you get?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'farthestPosition',
      prompt: [
        'Write `farthestPosition(jumps)`: the farthest position you can reach from position 0, by the same rules. If you can reach the end, the answer is the last position, not a place past the end of the list.',
      ],
      examples: [
        { input: 'farthestPosition([3, 2, 1, 0, 4])', output: '3' },
        { input: 'farthestPosition([2, 3, 1, 1, 4])', output: '4', note: 'The last position, though 4 + 4 = 8.' },
      ],
      constraints: ['The list has 1 to 1000 numbers.', 'Each number is a whole number from 0 to 100.'],
      starter: {
        javascript: `function farthestPosition(jumps) {
  return jumps.length - 1
}
`,
      },
      tests: [
        { args: [[3, 2, 1, 0, 4]], returns: 3 },
        { args: [[2, 3, 1, 1, 4]], returns: 4 },
        { args: [[0]], returns: 0 },
        { args: [[0, 5]], returns: 0 },
        { args: [[1, 1, 1]], returns: 2 },
        { args: [[4, 0, 0, 0, 0, 0, 1]], returns: 4 },
      ],
      hints: [
        'This is the same loop, but the answer is farthest itself.',
        'Stop when a position is past farthest: from then on, farthest cannot change.',
        'farthest can run past the end, so give back the smaller of farthest and the last position.',
      ],
      solutions: [
        {
          title: 'The farthest reach, kept inside the list',
          code: {
            javascript: `function farthestPosition(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) {
      break
    }
    farthest = Math.max(farthest, i + jumps[i])
  }
  return Math.min(farthest, jumps.length - 1)
}
`,
          },
          explanation:
            'By the invariant, every position up to farthest can be reached. When a position is past farthest, no later position can be reached to push it further, so farthest is final. Math.min keeps the answer inside the list.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Mark, then find the last mark',
          code: {
            javascript: `function farthestPosition(jumps) {
  const reach = []
  for (let i = 0; i < jumps.length; i++) {
    reach.push(false)
  }
  reach[0] = true
  let last = 0
  for (let i = 0; i < jumps.length; i++) {
    if (reach[i]) {
      last = i
      for (let step = 1; step <= jumps[i] && i + step < jumps.length; step++) {
        reach[i + step] = true
      }
    }
  }
  return last
}
`,
          },
          explanation: 'Every reachable position marks the ones it can land on, and the last marked position is the answer. Slower, but a useful check.',
          complexity: { time: 'O(n × k) for jumps of up to k.', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'jump-game',
    input: { jumps: [2, 3, 1, 1, 4] },
    intro: 'The lesson’s example. Watch the stretch marked "can reach" grow as farthest moves from 0 to 2, then 4, then 8, and check that every position looked at lies inside it.',
  },

  experiment: {
    visualizer: 'jump-game',
    intro: 'Change the jumps and run the walk again. Before each run, predict where farthest ends up and whether the last position can be reached.',
    tasks: [
      'Press "Stuck at a 0". Predict the value of farthest when the walk stops, and the position it stops at, then run it.',
      'Press "A 0 you can jump over". Predict the answer before running it.',
      'Press "A 0 at the start". Predict how many positions are looked at before the answer, then check.',
      'Type 2, 3, 0, 1, 4. The longest jump from position 0 lands on the 0. Predict whether the end can be reached, then run it.',
    ],
  },

  quiz: [
    {
      id: 'jump-game-quiz-run',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const jumps = [1, 2, 0, 0, 3]
let farthest = 0
let answer = true
for (let i = 0; i < jumps.length; i++) {
  if (i > farthest) {
    answer = false
    break
  }
  farthest = Math.max(farthest, i + jumps[i])
}
console.log(farthest)
console.log(answer)
`,
      },
      answer: ['3', 'false'],
      why: 'Position 0 reaches 1, position 1 reaches 3, and positions 2 and 3 hold 0s, so farthest stays 3. Position 4 is past 3: the answer is false, and farthest is 3.',
    },
    {
      id: 'jump-game-quiz-invariant',
      type: 'choice',
      question: 'Which statement is the loop invariant of canReachEnd?',
      options: [
        { text: 'Every position from 0 up to farthest can be reached.', correct: true, why: 'It is true before the loop, each turn keeps it true, and at the end it gives the answer.' },
        { text: 'farthest is always the last position of the list.', why: 'farthest starts at 0 and grows. It may never reach the last position.' },
        { text: 'Every position after farthest can be reached.', why: 'The other way round: positions after farthest have not been shown to be reachable, and some never are.' },
        { text: 'The route found so far uses the fewest jumps.', why: 'The loop never builds a route at all. It only keeps how far some route can get.' },
      ],
    },
    {
      id: 'jump-game-quiz-past',
      type: 'bug',
      question: 'This should print true for [2, 3, 1, 1, 4], but it prints false. Which line is wrong?',
      code: {
        javascript: `function canReachEnd(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i >= farthest) {
      return false
    }
    farthest = Math.max(farthest, i + jumps[i])
  }
  return true
}

console.log(canReachEnd([2, 3, 1, 1, 4]))
`,
      },
      line: 4,
      fixed: {
        javascript: `function canReachEnd(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) {
      return false
    }
    farthest = Math.max(farthest, i + jumps[i])
  }
  return true
}

console.log(canReachEnd([2, 3, 1, 1, 4]))
`,
      },
      fixedPrints: ['true'],
      why: 'A position equal to farthest can be reached: farthest is itself reachable. With >=, position 0 is called stuck at once, because 0 >= 0.',
    },
    {
      id: 'jump-game-quiz-reach',
      type: 'blank',
      question: 'Fill in the gap so that farthest grows by the farthest jump from position i, and the program prints true, then false.',
      code: {
        javascript: `function canReachEnd(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) {
      return false
    }
    farthest = Math.max(farthest, ___)
  }
  return true
}

console.log(canReachEnd([2, 3, 1, 1, 4]))
console.log(canReachEnd([3, 2, 1, 0, 4]))
`,
      },
      answers: ['i + jumps[i]', 'jumps[i] + i', 'i+jumps[i]', 'jumps[i]+i'],
      prints: ['true', 'false'],
      why: 'From position i you can jump up to jumps[i] places, so the farthest you can get from there is i + jumps[i]. jumps[i] alone forgets where you are standing.',
    },
    {
      id: 'jump-game-quiz-turn',
      type: 'order',
      question: 'Put the steps of one turn of the loop in order.',
      steps: [
        'Take the next position, i.',
        'If i is past farthest, give back false.',
        'Work out i + jumps[i], how far a jump from i can get.',
        'If that is past farthest, make it the new farthest.',
        'Move on to position i + 1.',
      ],
      why: 'The check comes before farthest is changed: a position that cannot be reached must not move farthest. Only then is the reach from i worked out and kept.',
    },
    {
      id: 'jump-game-quiz-trap',
      type: 'choice',
      question: 'In [3, 2, 1, 0, 4], why can position 4 never be reached?',
      options: [
        { text: 'Every position before it jumps to 3 at most, and position 3 holds a 0.', correct: true, why: '0 + 3, 1 + 2, 2 + 1 and 3 + 0 are all 3, so farthest stops at 3, short of 4.' },
        { text: 'Because 4 is the largest number in the list.', why: 'The size of the number at position 4 does not matter: it would only say how far you could jump from there.' },
        { text: 'Because the first jump, 3, is too short.', why: 'Other routes start with shorter jumps, but every one of them also ends on position 3.' },
        { text: 'Because there is a 0 in the list.', why: 'A 0 is only a trap when every route lands on it. In [2, 0, 1] the 0 is jumped over.' },
      ],
    },
  ],

  takeaways: [
    'The jump game asks whether the last position can be reached when each position says how far forward you may jump.',
    'Keep farthest, the farthest position reachable so far; if a position is past it, the answer is false.',
    'A loop invariant is true before a loop and after every turn; here, every position up to farthest can be reached.',
    'One pass is enough because jumps only go forward: O(n) time, O(1) memory.',
    'Always making the longest jump is a different greedy rule, and a wrong one: it can land on a 0.',
  ],

  related: [
    { lesson: 'greedy-intro', why: 'What makes an algorithm greedy.' },
    { lesson: 'interval-scheduling', why: 'The other way to prove a greedy algorithm right: an exchange argument.' },
    { lesson: 'breadth-first-search', why: 'The search behind the fewest-jumps answer, layer by layer.' },
    { lesson: 'when-greedy-fails', why: 'Telling a greedy rule that works from one that only sounds right.' },
  ],
}
