// Lesson 2 of "Interview problem-solving strategies". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'thinking-out-loud',
  module: 'interview-strategies',
  title: 'Thinking out loud: letting the interviewer follow you',
  summary:
    'Saying what you are about to do, what you just found out and what you are unsure of lets an interviewer follow, correct and help you, and explaining code line by line finds its bugs.',

  terms: [
    {
      term: 'rubber duck debugging',
      meaning: 'Finding a bug by explaining your code, line by line, out loud to someone or something that does not answer, such as a toy duck: the line where your words and the code disagree is the bug.',
    },
  ],

  intro: [
    'The last lesson gave you seven steps. This lesson is about the voice that goes with them. In an interview, the code you write is only half of what you hand in. The other half is what you say while you write it.',
    'Thinking out loud does not mean reading your code aloud word by word. It means saying what you are trying to do, why, and what you have just found out, so that the person beside you can follow your thinking without seeing inside your head.',
  ],

  why: [
    'An interviewer can only judge what they see and hear. If you sit in silence for ten minutes and then write a perfect answer, they still do not know how you got there, or how you would cope with a problem you could not solve. If you sit in silence and get stuck, they cannot help, because they do not know where you are stuck.',
    'Talking helps you too. Putting a thought into words forces it to be complete. “Some kind of loop” becomes “for each number, I need to know whether its partner has gone by”, and a hole in your reasoning often shows up the moment you hear yourself say it.',
  ],

  analogy: [
    'A pilot does not fly in silence. Each item on the checklist is read out and answered, and during the flight the crew say what they see and what they are about to do: “Starting the descent now.” The co-pilot hears every decision as it is made, so a wrong setting is caught at once, and if something goes wrong, the other person already knows the plan.',
    'In an interview, the interviewer is your co-pilot. Say each step of your checklist as you take it, and say what you are about to do before you do it. Then they can follow you, correct you early, and help when you need it.',
  ],

  beginner: [
    'Thinking out loud means saying three kinds of thing as you work:',
    {
      type: 'list',
      items: [
        'What you are about to do, and why: “The list is sorted, so I will try binary search.”',
        'What you have just found out: “19 is smaller than 33, so the target is not in the left half.”',
        'What you are unsure of: “I am not sure yet about an empty list. I will come back to it.”',
      ],
    },
    'Here is what it sounds like on binary search for 33 in [3, 8, 12, 19, 27, 33, 41, 56]:',
    {
      type: 'table',
      caption: 'Binary search for 33, said out loud',
      head: ['Moment', 'What you say'],
      rows: [
        ['The plan', '“The list is sorted, so I can look at the middle and rule out half of what is left each time.”'],
        ['The start', '“low is 0 and high is 7: the whole list.”'],
        ['First look', '“The middle is position 3, which holds 19. 19 is smaller than 33, and everything before it is smaller still, so I rule out positions 0 to 3. low becomes 4.”'],
        ['Second look', '“The middle of 4 to 7 is position 5, which holds 33. That is the target: return 5.”'],
        ['The check', '“If 33 were missing, low would pass high, and I would return -1.”'],
      ],
    },
    'Notice what is not said: “let middle equal Math dot floor of low plus high over two.” The interviewer can read the code. Say what the code is for, not each word of it.',
    'Asking is part of thinking out loud. Before you start, ask your clarifying questions. While you work, say the assumptions you are making, so they can be corrected: “I will assume the numbers are whole numbers. Is that fine?” When you are stuck, say exactly where: “I have the brute force, O(n²). The waste is the search for a partner, but I do not see yet how to avoid it.” Interviewers expect to give hints, and a sentence like that tells them which hint you need.',
    'Talking finds bugs, too. **Rubber duck debugging** is finding a bug by explaining your code, line by line, out loud, to someone or something that does not answer, even a toy duck on your desk. You say what each line should do; where your words and the line disagree, there is the bug. The name comes from the book The Pragmatic Programmer, in which a programmer carries a rubber duck around for exactly this.',
    {
      type: 'code',
      code: {
        javascript: `function pairWithSum(numbers, target) {
  let left = 0
  let right = numbers.length - 1
  while (left <= right) {
    const sum = numbers[left] + numbers[right]
    if (sum === target) {
      return [numbers[left], numbers[right]]
    }
    if (sum < target) {
      left++
    } else {
      right--
    }
  }
  return []
}

console.log(pairWithSum([2, 5, 9], 10))
`,
      },
      caption: 'Prints [5, 5], though the list has only one 5.',
    },
    'Explain it to the duck: “2 + 9 is 11, too big, so right moves down to the 5. 2 + 5 is 7, too small, so left moves up to the 5. Now left and right are both at position 1, and the loop keeps going while left is at most right... so it adds the 5 to itself.” Said out loud, the bug is plain: a pair needs two positions, so the loop must run only while `left < right`.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the checklist',
      text: 'A crew that calls out every action catches a wrong setting before it matters. Calling out each step of your checklist lets the interviewer catch a wrong turn in seconds instead of minutes, and lets you hear your own mistakes.',
    },
  ],

  technical: [
    'What it sounds like at each of the seven steps:',
    {
      type: 'table',
      caption: 'The seven steps, said out loud',
      head: ['Step', 'What it sounds like'],
      rows: [
        ['1. Understand', '“Let me say it back...” and then your clarifying questions.'],
        ['2. Inputs and outputs', '“So the function takes a sorted list and a target, and returns a position, or -1.”'],
        ['3. Edge cases', '“Cases to watch: an empty list, one item, a target that is missing. I will note them.”'],
        ['4. Brute force', '“The simple way checks every item, which is O(n).”'],
        ['5. Optimise', '“The list is sorted, so one look at the middle rules out half: O(log n).”'],
        ['6. Complexity', '“O(log n) time, because each look halves the range; O(1) memory, three variables.”'],
        ['7. Test', '“Let me trace the example... now the empty list: high is -1, the loop never runs, I return -1.”'],
      ],
    },
    'Silence is allowed. “Let me think about this for a moment”, followed by real thinking, is far better than talking without saying anything. Afterwards, say what you thought.',
    'While you write code, say the purpose of each part before you write it, not its syntax after. Use the variable names, so that the interviewer can match your words to the screen: “left starts at the smallest number, right at the largest.”',
    'When you are stuck, say what you know, what you tried and where it fails. Work a tiny example by hand, out loud: two or three items often show the idea. Then ask a specific question rather than “Can I have a hint?”.',
    'When you are given a hint, say it back in your own words, say how it changes your plan, then use it. When you find a mistake of your own, say so plainly (“That is wrong: this loop never runs for one item”) and fix it. Finding your own bugs is a good sign, not a bad one.',
    'Rubber duck debugging works for the same reason tracing does: it makes you say what each line really does with the current values, instead of what you remember meaning it to do. It works with no listener at all. Writing a careful question to a colleague often answers it before you send it.',
  ],

  figures: [
    {
      figure: 'said-aloud',
      caption:
        'Binary search for 33 in eight sorted numbers, with what you would say at each look: 19 at position 3 is too small, so positions 0 to 3 are ruled out; then 33 at position 5 is the target.',
    },
  ],

  walkthrough: {
    intro:
      'Binary search that says out loud what each look finds and rules out, as you would in an interview: first for 33, which is there, then for 20, which is not.',
    code: {
      javascript: `function search(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    const value = items[middle]
    if (value === target) {
      console.log('position ' + middle + ' holds ' + value + ': found it')
      return middle
    }
    if (value < target) {
      console.log('position ' + middle + ' holds ' + value + ': too small, rule out ' + low + ' to ' + middle)
      low = middle + 1
    } else {
      console.log('position ' + middle + ' holds ' + value + ': too big, rule out ' + middle + ' to ' + high)
      high = middle - 1
    }
  }
  console.log('low has passed high: nothing left')
  return -1
}

const items = [3, 8, 12, 19, 27, 33, 41, 56]
console.log(search(items, 33))
console.log(search(items, 20))
`,
    },
    steps: [
      { lines: [23, 24], text: 'The sorted list from the example, and a search for 33.' },
      { lines: [1, 4], text: 'The search range is the whole list: low is 0, high is 7. It is not empty, so the loop runs.' },
      { lines: [5, 6], text: 'The middle of 0 to 7, rounded down, is position 3. It holds 19.' },
      { lines: [11, 13], text: '19 is not 33, and it is smaller. Say it: positions 0 to 3 are all too small. low moves to 4.' },
      { lines: [4, 9], text: 'The range is 4 to 7; its middle is position 5, which holds 33. Say that it is found, and return 5.' },
      { lines: [24], text: 'The program prints the 5 it got back.' },
      { lines: [25], text: 'Now 20, which is not in the list. The first look is the same: 19 is too small, rule out 0 to 3.' },
      { lines: [14, 17], text: 'In 4 to 7, position 5 holds 33: too big, rule out 5 to 7, and high moves to 4. Then position 4 holds 27: too big again, rule out 4 to 4, and high moves to 3.' },
      { lines: [19, 20], text: 'low is 4 and high is 3: the range is empty. Say why the search stops, and return -1, which the program prints.' },
    ],
    output: [
      'position 3 holds 19: too small, rule out 0 to 3',
      'position 5 holds 33: found it',
      '5',
      'position 3 holds 19: too small, rule out 0 to 3',
      'position 5 holds 33: too big, rule out 5 to 7',
      'position 4 holds 27: too big, rule out 4 to 4',
      'low has passed high: nothing left',
      '-1',
    ],
  },

  complexity: {
    time: {
      summary:
        'For the walkthrough’s search, on n sorted numbers: O(log n), one printed sentence per look. Saying it out loud adds nothing to the cost; a search from the front, the brute force, is O(n).',
      best: 'The target is the first middle: one look, however long the list.',
      average: 'Each look halves the range, so about log₂ n looks.',
      worst: 'The target is missing or found at the last look: ⌊log₂ n⌋ + 1 looks, 4 for eight numbers.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Every look either finds the target or rules out at least half of the range that is left.',
        'Eight numbers leave at most 4 after one look, then 2, then 1: at most 4 looks, against 8 for a search from the front.',
      ],
    },
    space: {
      summary: 'Four variables, low, high, middle and value, however long the list.',
      growth: 'constant',
      why: ['Each look reuses the same four variables, and the sentences are printed as they are said, never kept in a list.'],
    },
  },

  prosCons: {
    pros: [
      'The interviewer can follow and judge your reasoning, even if the code is not finished.',
      'Mistakes are caught early, by you or by them, while they are cheap to fix.',
      'When you are stuck, the interviewer knows exactly where, so a hint can be precise.',
      'Explaining code line by line finds bugs that reading it silently misses.',
    ],
    cons: [
      'It takes practice: talking and coding at once feels slow and awkward at first.',
      'Talk without content, such as reading syntax aloud or filling every silence, hides your thinking instead of showing it.',
      'You must be willing to say “that does not work” out loud and change course.',
    ],
  },

  mistakes: [
    {
      title: 'Reading the syntax aloud',
      text: 'Saying “for let i equals zero, i less than length” tells the interviewer nothing they cannot see. Say what the code is for: “I go through each number once, remembering the ones I have seen.”',
    },
    {
      title: 'Going quiet when stuck',
      text: 'Being stuck is the worst moment to stop talking: the interviewer cannot help with a problem they cannot see. Say what you have, what you tried and where it breaks, then work a tiny example out loud.',
    },
    {
      title: 'Explaining what you meant, not what you wrote',
      text: 'Rubber duck debugging fails if you describe the line you meant to write. Read the line that is really there and say what it does with the current values: “low is 0 and high is 0. Is 0 less than 0? No, so the loop does not run.”',
      wrong: {
        javascript: `function findPosition(items, target) {
  let low = 0
  let high = items.length - 1
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}

console.log(findPosition([42], 42))
`,
      },
      right: {
        javascript: `function findPosition(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}

console.log(findPosition([42], 42))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Coding interviews',
      text: 'Interviewers judge how you reason as well as the code you finish with. Talking through the problem is how they see the reasoning, and how they know which hint would help.',
    },
    {
      title: 'Pair programming',
      text: 'Two programmers share one computer: one types, the other reviews, and both talk through each decision as it is made. Many teams work this way, and it is the same skill as thinking out loud.',
    },
    {
      title: 'Asking for help',
      text: 'Programmers often find their own bug while writing a careful question about it for a colleague or a forum. Describing the problem precisely is rubber duck debugging in writing.',
    },
  ],

  interview: [
    {
      id: 'thinking-out-loud-why',
      level: 'beginner',
      type: 'concept',
      question: 'Why do interviewers ask you to think out loud, and what should you say when you get stuck?',
      expects:
        'They judge reasoning, not only the final code: talking lets them follow it, correct a wrong turn early and give a useful hint. When stuck: say what you know, what you tried and where it fails, work a tiny example out loud, and ask a specific question.',
      approach: 'Think about what the interviewer can and cannot see, then about what they would need to hear to help you.',
      steps: [
        'The interviewer can only judge what they see and hear.',
        'Talking shows your plan, the trade-offs you weigh and the checks you make.',
        'It lets them steer you early if you head the wrong way.',
        'When stuck: say what you have, what you tried and where it breaks; try a tiny example out loud; ask a specific question.',
      ],
      why: 'A silent candidate gives the interviewer nothing to judge or to help with. One who explains shows their reasoning, and turns being stuck into a conversation.',
      alternatives: [],
      hints: ['What can an interviewer learn from ten minutes of silence?', 'If you were the interviewer, what would you need to hear before you could give a helpful hint?'],
      followUps: ['Is it ever fine to be quiet?', 'How do you take a hint without losing your own plan?'],
    },
    {
      id: 'thinking-out-loud-narrate',
      level: 'intermediate',
      type: 'output',
      question: 'This code says out loud what each move of two pointers rules out, on a sorted list. What does it print?',
      snippet: {
        javascript: `const numbers = [1, 4, 5, 8, 10, 14]
const target = 13
let left = 0
let right = numbers.length - 1
while (left < right) {
  const sum = numbers[left] + numbers[right]
  if (sum === target) {
    console.log('found ' + numbers[left] + ' + ' + numbers[right])
    break
  }
  if (sum < target) {
    console.log(sum + ' is too small: rule out ' + numbers[left])
    left++
  } else {
    console.log(sum + ' is too big: rule out ' + numbers[right])
    right--
  }
}
`,
      },
      expects:
        'Five lines: 15 is too big: rule out 14; 11 is too small: rule out 1; 14 is too big: rule out 10; 12 is too small: rule out 4; found 5 + 8. A strong answer says why each number can be ruled out.',
      approach: 'Keep two fingers on the list, one for each pointer. Work out each sum, then say which pointer moves and which number leaves for good.',
      steps: [
        '1 + 14 = 15, too big: 14 is ruled out, right moves to 10.',
        '1 + 10 = 11, too small: 1 is ruled out, left moves to 4.',
        '4 + 10 = 14, too big: 10 is ruled out. 4 + 8 = 12, too small: 4 is ruled out.',
        '5 + 8 = 13: found it.',
      ],
      why: 'A sum that is too big means the largest number left is too big even with the smallest, so it can never be in the pair; a sum that is too small rules out the smallest number in the same way.',
      alternatives: [],
      hints: ['Start with the two ends: what is 1 + 14?', 'After each sum exactly one number is ruled out: the one whose pointer moves.'],
      followUps: ['What would it print for a target of 100?', 'Why can a number ruled out never come back?'],
    },
    {
      id: 'thinking-out-loud-duck',
      level: 'advanced',
      type: 'debugging',
      question:
        'This should return the largest total of k numbers in a row. For [1, 4, 2, 10, 3] and k = 2 the answer is 13 (10 + 3), but it returns 11. Explain the code out loud, line by line, until you find the bug, then fix it.',
      snippet: {
        javascript: `function bestWindow(numbers, k) {
  let sum = 0
  for (let i = 0; i < k; i++) {
    sum = sum + numbers[i]
  }
  let best = sum
  for (let i = k; i < numbers.length; i++) {
    sum = sum + numbers[i] - numbers[i - k + 1]
    best = Math.max(best, sum)
  }
  return best
}

console.log(bestWindow([1, 4, 2, 10, 3], 2))
`,
      },
      expects:
        'Line 8 takes away the wrong number. When the window moves on to end at i, it held positions i − k to i − 1, so the number leaving is at i − k, not i − k + 1. Saying “which number leaves the window?” with real values (i is 2, the window was 0 to 1, so 1 leaves, not 4) finds it. The fix is `numbers[i - k]`.',
      approach: 'Explain one slide of the window with real numbers: which positions were in it, which one comes in, which one goes out.',
      steps: [
        'The first loop adds positions 0 and 1: sum is 5. Correct.',
        'Slide to i = 2: the new window should be positions 1 and 2. Add numbers[2], take away numbers[0].',
        'The code takes away numbers[2 − 2 + 1], which is numbers[1], the 4 that should stay: sum becomes 3 instead of 6.',
        'Fix: take away numbers[i - k]. Then the totals are 5, 6, 12, 13, and the answer is 13.',
      ],
      code: {
        javascript: `function bestWindow(numbers, k) {
  let sum = 0
  for (let i = 0; i < k; i++) {
    sum = sum + numbers[i]
  }
  let best = sum
  for (let i = k; i < numbers.length; i++) {
    sum = sum + numbers[i] - numbers[i - k]
    best = Math.max(best, sum)
  }
  return best
}

console.log(bestWindow([1, 4, 2, 10, 3], 2))
`,
      },
      why: 'A window of k numbers that moves right by one gains the number at i and loses the one k places behind it, at i − k. Saying the positions out loud makes the off-by-one visible.',
      complexity: { time: 'O(n): one add and one take-away per move.', space: 'O(1): sum, best and i.' },
      alternatives: ['Add up each window from scratch: O(n × k), slower, but a simple version to test the fast one against.'],
      hints: [
        'Trace one slide with real numbers. When i is 2, which positions should the window hold?',
        'Which number leaves the window, and which one does line 8 take away?',
      ],
      followUps: ['Which test would have caught this before the interviewer did?', 'What should the function return when k is larger than the list?'],
    },
  ],

  exercises: [
    {
      id: 'thinking-out-loud-fix-search',
      title: 'Explain it to the duck',
      level: 'beginner',
      kind: 'function',
      functionName: 'findPosition',
      prompt: [
        '`findPosition(items, target)` should return the position of `target` in the sorted list `items`, or -1 if it is not there. It is nearly right, but it fails on some inputs.',
        'Do not guess. Explain it out loud, line by line, with a one-item list such as [42] and a target of 42, saying what each variable holds. Fix the line where your words and the code disagree.',
      ],
      examples: [
        { input: 'findPosition([42], 42)', output: '0' },
        { input: 'findPosition([3, 8, 12, 19], 19)', output: '3' },
      ],
      constraints: ['The list is sorted, smallest first, with no repeats.', 'Keep the halving: do not replace it with a search from the front.'],
      starter: {
        javascript: `function findPosition(items, target) {
  // Return the position of target in the sorted list items, or -1 if it is not there.
  let low = 0
  let high = items.length - 1
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}
`,
      },
      tests: [
        { args: [[42], 42], returns: 0 },
        { args: [[3, 8, 12, 19], 19], returns: 3 },
        { args: [[], 5], returns: -1 },
        { args: [[3, 8, 12, 19, 27, 33, 41, 56], 33], returns: 5 },
        { args: [[3, 8], 9], returns: -1 },
        { args: [[3, 8, 12], 3], returns: 0 },
      ],
      hints: [
        'With [42], what are low and high before the loop?',
        'Say the loop’s condition out loud with those values. Does the loop run at all?',
        'When low equals high, one item is still left to look at. The loop must run while low <= high.',
      ],
      solutions: [
        {
          title: 'Let the loop look at the last item',
          code: {
            javascript: `function findPosition(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}
`,
          },
          explanation:
            'Explained out loud: “low is 0, high is 0, so one item is left. Is 0 less than 0? No, so I never look at it.” The range from low to high still holds one item when they are equal, so the loop must run while low <= high. With [3, 8, 12, 19] and 19 the same thing happens at the end: the range shrinks to position 3 alone, and the loop stops without looking at it.',
          complexity: { time: 'O(log n).', space: 'O(1).' },
        },
        {
          title: 'The slow, simple version to test against',
          code: {
            javascript: `function findPosition(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}
`,
          },
          explanation:
            'A search from the front gives the same answers and is too simple to get wrong. It breaks the constraint, so it is not the answer to hand in, but running both on the same inputs and comparing is a good way to check the fast one.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'thinking-out-loud-narrate-search',
      title: 'Say each look',
      level: 'intermediate',
      kind: 'function',
      functionName: 'narrateSearch',
      prompt: [
        'Write `narrateSearch(items, target)`: binary search on the sorted list `items`, returning a list of the sentences you would say, one for each look.',
        'For a look at position p that holds v, the sentence is p, a colon and a space, v, and then “too small”, “too big” or “found”, as in `3: 19 too small`. If the search ends without finding the target, add one last sentence, `not there`.',
      ],
      examples: [
        { input: 'narrateSearch([3, 8, 12, 19, 27, 33, 41, 56], 33)', output: "['3: 19 too small', '5: 33 found']" },
        { input: 'narrateSearch([], 4)', output: "['not there']", note: 'There is nothing to look at.' },
      ],
      constraints: ['The list is sorted, smallest first, with no repeats, and holds 0 to 15 numbers.', 'Take the middle as Math.floor((low + high) / 2).'],
      starter: {
        javascript: `function narrateSearch(items, target) {
  // Return one sentence for each look, such as '3: 19 too small', and 'not there' at the end if target is missing.
  const said = []
  return said
}
`,
      },
      tests: [
        { args: [[3, 8, 12, 19, 27, 33, 41, 56], 33], returns: ['3: 19 too small', '5: 33 found'] },
        { args: [[], 4], returns: ['not there'] },
        { args: [[42], 42], returns: ['0: 42 found'] },
        { args: [[42], 7], returns: ['0: 42 too big', 'not there'] },
        { args: [[3, 8, 12, 19, 27, 33, 41, 56], 20], returns: ['3: 19 too small', '5: 33 too big', '4: 27 too big', 'not there'] },
        { args: [[3, 8, 12, 19, 27, 33, 41, 56], 56], returns: ['3: 19 too small', '5: 33 too small', '6: 41 too small', '7: 56 found'] },
      ],
      hints: [
        'Start from an ordinary binary search, then add one push for each look.',
        'Push the sentence in each of the three branches: found, too small, too big.',
        'Push "not there" only after the loop, which is reached only when nothing was found.',
      ],
      solutions: [
        {
          title: 'Binary search that records what it says',
          code: {
            javascript: `function narrateSearch(items, target) {
  const said = []
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    const value = items[middle]
    if (value === target) {
      said.push(middle + ': ' + value + ' found')
      return said
    }
    if (value < target) {
      said.push(middle + ': ' + value + ' too small')
      low = middle + 1
    } else {
      said.push(middle + ': ' + value + ' too big')
      high = middle - 1
    }
  }
  said.push('not there')
  return said
}
`,
          },
          explanation:
            'Each look pushes exactly one sentence, in the branch it takes, so the list is the search said out loud. Returning inside the found branch means "not there" is only pushed when the loop ends because low has passed high. An empty list never enters the loop.',
          complexity: { time: 'O(log n): one look and one sentence each time the range halves.', space: 'O(log n) for the sentences.' },
        },
        {
          title: 'The same search, written to call itself',
          code: {
            javascript: `function narrateSearch(items, target) {
  const said = []
  look(items, target, 0, items.length - 1, said)
  return said
}

function look(items, target, low, high, said) {
  if (low > high) {
    said.push('not there')
    return
  }
  const middle = Math.floor((low + high) / 2)
  const value = items[middle]
  if (value === target) {
    said.push(middle + ': ' + value + ' found')
  } else if (value < target) {
    said.push(middle + ': ' + value + ' too small')
    look(items, target, middle + 1, high, said)
  } else {
    said.push(middle + ': ' + value + ' too big')
    look(items, target, low, middle - 1, said)
  }
}
`,
          },
          explanation:
            'Each call is one look at its own range. An empty range is the base case and says "not there"; otherwise the call says what it found and hands the half that is left to the next call.',
          complexity: { time: 'O(log n).', space: 'O(log n) for the sentences and the calls waiting on the call stack.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'binary-search',
    input: { numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 33 },
    intro:
      'The lesson’s example. Each step’s note is what saying it out loud sounds like: where the middle is, what it holds, and what that rules out. Read each note aloud before you move on.',
  },

  experiment: {
    visualizer: 'pair-sum',
    intro:
      'Two pointers on a sorted list. Before each press of step, say out loud what the next sum will be and which number it rules out; then check your sentence against the note.',
    tasks: [
      'On “The example”, before the first step, say the first sum. Is 1 + 11 too big or too small, and which number does that rule out?',
      'Keep going, saying each sum and the number it rules out before you press step. How many of your sentences matched the notes?',
      'Choose “No pair”. Predict out loud the moment you can say “there is no pair”, then check where the pointers meet.',
      'Choose “Two equal numbers”. Predict whether 5 + 5 is found, and explain why the two pointers can never point at the same 5.',
    ],
  },

  quiz: [
    {
      id: 'thinking-out-loud-quiz-well',
      type: 'choice',
      question: 'You are halfway through a binary search in an interview. Which of these is thinking out loud done well?',
      options: [
        {
          text: '“19 is smaller than 33, so the target can only be to the right. low moves to 4.”',
          correct: true,
          why: 'It says what was found, what that means, and what happens next, using the variable names on the screen.',
        },
        {
          text: '“Let middle equal Math dot floor of low plus high, over two.”',
          why: 'That reads the syntax aloud. The interviewer can see the code; they want to hear what it is for.',
        },
        {
          text: '“Hmm... OK... right... yes.”',
          why: 'Sounds without content tell the interviewer nothing about your reasoning. A short, honest silence would be better.',
        },
        {
          text: 'Nothing until the code is finished, then “Done.”',
          why: 'The interviewer has seen none of the reasoning, and could not have helped if you had gone wrong.',
        },
      ],
    },
    {
      id: 'thinking-out-loud-quiz-output',
      type: 'output',
      question: 'This search says each look out loud. What does it print?',
      code: {
        javascript: `const items = [2, 5, 8, 11, 14]
const target = 14
let low = 0
let high = items.length - 1
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (items[middle] === target) {
    console.log('position ' + middle + ' holds ' + items[middle] + ': found')
    break
  }
  if (items[middle] < target) {
    console.log('position ' + middle + ' holds ' + items[middle] + ': too small')
    low = middle + 1
  } else {
    console.log('position ' + middle + ' holds ' + items[middle] + ': too big')
    high = middle - 1
  }
}
`,
      },
      answer: ['position 2 holds 8: too small', 'position 3 holds 11: too small', 'position 4 holds 14: found'],
      why: 'The middle of 0 to 4 is 2, holding 8: too small, so low becomes 3. The middle of 3 to 4 is 3 (rounded down), holding 11: too small again, so low becomes 4. Position 4 holds 14.',
    },
    {
      id: 'thinking-out-loud-quiz-says',
      type: 'bug',
      question: 'This code finds the pair correctly, but one of the sentences it says out loud does not match what the code does. Which line says the wrong thing?',
      code: {
        javascript: `const numbers = [1, 3, 4, 6, 8, 11]
const target = 10
let left = 0
let right = numbers.length - 1
while (left < right) {
  const sum = numbers[left] + numbers[right]
  if (sum === target) {
    console.log('found ' + numbers[left] + ' + ' + numbers[right])
    break
  }
  if (sum < target) {
    console.log(sum + ' is too small: rule out ' + numbers[right])
    left++
  } else {
    console.log(sum + ' is too big: rule out ' + numbers[right])
    right--
  }
}
`,
      },
      line: 12,
      fixed: {
        javascript: `const numbers = [1, 3, 4, 6, 8, 11]
const target = 10
let left = 0
let right = numbers.length - 1
while (left < right) {
  const sum = numbers[left] + numbers[right]
  if (sum === target) {
    console.log('found ' + numbers[left] + ' + ' + numbers[right])
    break
  }
  if (sum < target) {
    console.log(sum + ' is too small: rule out ' + numbers[left])
    left++
  } else {
    console.log(sum + ' is too big: rule out ' + numbers[right])
    right--
  }
}
`,
      },
      fixedPrints: ['12 is too big: rule out 11', '9 is too small: rule out 1', '11 is too big: rule out 8', '9 is too small: rule out 3', 'found 4 + 6'],
      why: 'When the sum is too small, the code moves left up: the smallest number is the one ruled out, not the largest. Line 12 names numbers[right], so it says “rule out 8” while the code drops the 1. Words that do not match the code are exactly what an explanation should catch.',
    },
    {
      id: 'thinking-out-loud-quiz-gap',
      type: 'blank',
      question: 'When the middle holds a number that is too big, which positions does that rule out? Fill in the gap so that each “too big” sentence names the first of them.',
      code: {
        javascript: `const items = [3, 8, 12, 19, 27, 33, 41, 56]
const target = 20
let low = 0
let high = items.length - 1
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  const value = items[middle]
  if (value === target) {
    console.log(value + ' found')
    break
  }
  if (value < target) {
    console.log(value + ' is too small: rule out ' + low + ' to ' + middle)
    low = middle + 1
  } else {
    console.log(value + ' is too big: rule out ' + ___ + ' to ' + high)
    high = middle - 1
  }
}
`,
      },
      answers: ['middle'],
      prints: ['19 is too small: rule out 0 to 3', '33 is too big: rule out 5 to 7', '27 is too big: rule out 4 to 4'],
      why: 'The list is sorted, so a middle that is too big rules out itself and everything after it, up to high. The first position ruled out is the middle, just as it is the last one ruled out when the middle is too small.',
    },
    {
      id: 'thinking-out-loud-quiz-order',
      type: 'order',
      question: 'Put what you would say during binary search for 33 in [3, 8, 12, 19, 27, 33, 41, 56] in order.',
      steps: [
        '“The list is sorted, so I can rule out half each time.”',
        '“low is 0 and high is 7: the whole list.”',
        '“Position 3 holds 19, too small: I rule out 0 to 3.”',
        '“Position 5 holds 33: that is the target.”',
        '“If it were missing, low would pass high and I would return -1.”',
      ],
      why: 'The plan comes first, so the interviewer knows what to expect; then the start, each look as it happens, and finally a check of the case you have not seen run.',
    },
    {
      id: 'thinking-out-loud-quiz-stuck',
      type: 'choice',
      question: 'You have the brute force working, but no faster idea comes. What is the most useful thing to say?',
      options: [
        {
          text: '“The brute force is O(n²). The waste is searching for each partner again; I am not sure yet how to avoid it.”',
          correct: true,
          why: 'It says what you have, its cost, and exactly where you are stuck, so the interviewer can give a precise hint.',
        },
        {
          text: '“Can I have a hint?”',
          why: 'Asking is fine, but this says nothing about where you are stuck, so any hint will be a guess.',
        },
        {
          text: 'Nothing: keep thinking in silence until an idea comes.',
          why: 'A short silence is fine. A long one hides everything, and the interviewer cannot help with a problem they cannot see.',
        },
        {
          text: '“This cannot be done faster.”',
          why: 'Unless you can show why, it closes the conversation. Say what you have tried instead.',
        },
      ],
    },
  ],

  takeaways: [
    'Say what you are about to do and why, what you have just found out, and what you are unsure of.',
    'Say the purpose of code, not its syntax, and use the variable names so your words match the screen.',
    'When stuck, say what you know, what you tried and where it breaks: that makes a precise hint possible.',
    'Rubber duck debugging: explain each line out loud with real values; where your words and the line disagree, there is the bug.',
    'A short silence to think is fine. Say that you are thinking, then share what you found.',
  ],

  related: [
    { lesson: 'the-seven-steps', why: 'The seven steps this lesson puts into words.' },
    { lesson: 'binary-search', why: 'The search said out loud in this lesson’s example and figure.' },
    { lesson: 'two-pointers-opposite-ends', why: 'The pointer moves the experiment asks you to explain.' },
    { lesson: 'tracing-code', why: 'Tracing by hand, which rubber duck debugging does out loud.' },
  ],
}
