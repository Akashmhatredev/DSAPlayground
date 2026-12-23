// Lesson 7 of "Sorting". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'choosing-a-sort',
  module: 'sorting',
  title: 'Choosing a sort',
  summary:
    'No sort is best for everything: the right one depends on the size and shape of the data, whether equal items must keep their order and how much memory there is, and is usually the built-in sort.',

  terms: [
    {
      term: 'comparator',
      meaning: 'A function given to a sort that says which of two items goes first: a negative number for the first, a positive number for the second, 0 for neither.',
    },
    {
      term: 'hybrid sort',
      meaning: 'A sort that combines two methods, using each where it is strongest, such as merging for long stretches and insertion sort for short ones.',
    },
  ],

  intro: [
    'This module has taught six sorts. Each one is the best choice somewhere: insertion sort for short or nearly sorted arrays, merge sort for a guaranteed n × log₂ n and stability, quick sort for speed in place, counting sort for small whole numbers, selection sort when writing is expensive, and bubble sort for understanding the rest.',
    'In everyday JavaScript, though, you will rarely write any of them. You will call the language’s own sort. This lesson puts the six side by side, explains how the built-in sort behaves and what it costs, and shows the trap that catches almost everyone the first time they sort numbers.',
  ],

  why: [
    'Choosing a sort badly rarely gives a wrong answer; it gives a slow one, or a subtly scrambled one. A quadratic sort on a million items takes hours instead of a second. A sort that is not stable reshuffles names within each grade. A built-in sort called without the right comparator puts 10 before 9.',
    'Knowing the trade-offs lets you read a situation quickly: how much data, in what shape, with what promises needed. And knowing exactly what the built-in sort does lets you trust it, which is what you will do most of the time.',
  ],

  analogy: [
    'Think about getting somewhere. To cross the room you walk: fetching a bicycle would take longer than the trip. For a few miles the bicycle wins. For two hundred miles you take the train, even though buying a ticket and getting to the station is a fixed cost that would be silly for a short hop.',
    'Sorts are the same. Merge sort’s splitting and copying is the trip to the station: wasted on five items, essential for five million. Insertion sort is walking: unbeatable for short distances and hopeless for long ones. Counting sort is a lift: wonderful, but only if your journey is up and down one building.',
    'The best real journeys mix them: walk to the station, take the train, walk at the other end. The best real sorts do exactly that too.',
  ],

  beginner: [
    'Four questions decide most choices: How many items are there? Are they in random order, or nearly sorted already? Must items with equal sort keys keep their order? Are the sort keys small whole numbers from a known range? The table puts the six sorts side by side; each name leads to its lesson.',
    {
      type: 'table',
      head: ['Sort', 'Best', 'Average', 'Worst', 'Extra memory', 'Stable'],
      rows: [
        ['Bubble sort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'yes'],
        ['Selection sort', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'no'],
        ['Insertion sort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'yes'],
        ['Merge sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'yes'],
        ['Quick sort', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'no'],
        ['Counting sort', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'yes'],
      ],
      links: ['bubble-sort', 'selection-sort', 'insertion-sort', 'merge-sort', 'quick-sort', 'counting-sort'],
      caption: 'The six sorts of this module: time, extra memory and stability',
    },
    'JavaScript arrays have a built-in `sort` method. It sorts the array in place and also returns it. Called with nothing, it compares the items as text, character by character, which is right for words and wrong for numbers:',
    {
      type: 'code',
      code: {
        javascript: `const marks = [10, 9, 1, 25]
marks.sort()
console.log(marks)

marks.sort((a, b) => a - b)
console.log(marks)
`,
      },
      caption: 'Prints [1, 10, 25, 9], then [1, 9, 10, 25].',
    },
    'As text, “10” comes before “9” for the same reason “ant” comes before “bee”: the first characters decide, and 1 comes before 9. To sort numbers, give `sort` a **comparator**: a function that takes two items, a and b, and returns a negative number if a should go first, a positive number if b should go first, and 0 if neither. `(a, b) => a - b` does exactly that for ascending order: if a is smaller, a − b is negative. For descending order, use `(a, b) => b - a`.',
    'A comparator can look at any part of an item. To sort pupils stored as `[name, grade]` by grade, compare the grades: `(a, b) => a[1] - b[1]`. Since 2019 the language has required `sort` to be stable, so pupils with the same grade keep their order.',
    'The built-in sort in Chrome is a **hybrid sort**: it combines two methods, each where it is strongest. It looks for stretches that are already in order, sorts short stretches with insertion sort, and joins stretches together by merging. That makes it O(n log n) like merge sort, stable like merge sort, and adaptive like insertion sort.',
  ],

  technical: [
    'Rules of thumb, roughly in the order to ask them:',
    {
      type: 'list',
      items: [
        'Sort keys are small whole numbers, and there are many items: counting sort, O(n + k).',
        'A short array, or one that is nearly sorted: insertion sort, close to O(n) when nearly sorted.',
        'Equal items must keep their order, or the worst case must be guaranteed: merge sort, or the built-in sort.',
        'Memory is tight and the data is random: quick sort with a middle or random pivot.',
        'Only the k smallest are wanted: k rounds of selection sort, about k × n comparisons.',
        'Anything else in JavaScript: the built-in sort, with a comparator for numbers.',
      ],
    },
    'The built-in sort makes about n × log₂ n calls to the comparator, so the comparator should be quick: comparing two numbers or two short strings. A comparator must also be consistent. Returning a true or false, as in `(a, b) => a > b`, is a common mistake: false counts as 0, “neither goes first”, so the sort is told that a smaller item is equal to a bigger one, and the result depends on the browser.',
    'Sorting by two keys is one comparator: compare the first keys, and only if they are equal, compare the second. Or sort by the second key first and then by the first key, relying on stability to keep the earlier order among equals.',
    '`sort` changes the array it is called on. To keep the original, sort a copy: `[...items].sort(comparator)`. Browsers since 2023 also have `items.toSorted(comparator)`, which returns a sorted copy.',
  ],

  figures: [
    {
      figure: 'sort-chooser',
      caption:
        'Four questions to ask before choosing a sort. Each “yes” leads to the sort that fits; if every answer is “no”, use the built-in sort with a comparator.',
    },
  ],

  walkthrough: {
    intro: 'A leaderboard: players sorted by score, highest first, with players on equal scores kept in the order they finished. Then the trap with plain numbers.',
    code: {
      javascript: `const players = [['Ava', 30], ['Ben', 45], ['Cara', 30], ['Dev', 12]]

players.sort((a, b) => b[1] - a[1])
console.log(players.map((player) => player[0] + ' ' + player[1]).join(', '))

const marks = [10, 9, 1, 25]
console.log([...marks].sort())
console.log([...marks].sort((a, b) => a - b))
console.log(marks)
`,
    },
    steps: [
      { lines: [1], text: 'Four players as [name, score], in the order they finished. Ava and Cara both scored 30.' },
      {
        lines: [3],
        text: 'Sort by score, highest first: b’s score minus a’s is negative when a scored more, so a goes first. The sort is stable, so Ava stays ahead of Cara.',
      },
      { lines: [4], text: 'Print each name with its score: Ben 45, Ava 30, Cara 30, Dev 12.' },
      { lines: [6], text: 'Four plain numbers, as marks.' },
      { lines: [7], text: 'Sorting a copy with no comparator compares them as text: [1, 10, 25, 9].' },
      { lines: [8], text: 'With `(a, b) => a - b` they are compared as numbers: [1, 9, 10, 25].' },
      { lines: [9], text: 'Both sorts worked on copies, so `marks` is still in its original order.' },
    ],
    output: ['Ben 45, Ava 30, Cara 30, Dev 12', '[1, 10, 25, 9]', '[1, 9, 10, 25]', '[10, 9, 1, 25]'],
  },

  complexity: {
    time: {
      summary: 'The built-in sort in Chrome: about n × log₂ n comparator calls, fewer on data that is partly in order.',
      best: 'Already sorted: it finds one long stretch in order and stops after about n comparisons.',
      average: 'Data in random order needs about n × log₂ n comparisons, like merge sort.',
      worst: 'At most about n × log₂ n comparisons: merging guarantees it.',
      growth: { best: 'linear', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Merging stretches together gives merge sort’s guaranteed n × log₂ n.',
        'Finding stretches that are already in order, and using insertion sort on short ones, makes it adaptive.',
        'Other browsers use different code, also built on merging, so their counts differ a little.',
      ],
    },
    space: {
      summary: 'Up to n extra places for merging, managed by the engine.',
      growth: 'linear',
      why: ['Merging needs room outside the array, as in merge sort. The engine allocates and frees it.'],
    },
  },

  prosCons: {
    pros: [
      'The built-in sort is O(n log n), stable and adaptive, and already written and tested.',
      'A comparator lets one sort handle numbers, strings, either direction and any part of an item.',
      'Knowing the table lets you pick a special sort when it really is better, such as counting sort for ages.',
    ],
    cons: [
      'Without a comparator, numbers are sorted as text.',
      'It changes the array in place, which can surprise code that still needs the original order.',
      'A wrong comparator gives wrong orders that can differ from browser to browser.',
      'It cannot beat O(n log n) comparisons where counting sort could.',
    ],
  },

  mistakes: [
    {
      title: 'Sorting numbers without a comparator',
      text: 'With nothing passed in, `sort` compares items as text, so `[10, 9, 1]` becomes `[1, 10, 9]`. It looks almost right with small numbers, which is why it slips through. Always pass `(a, b) => a - b` for numbers.',
      wrong: {
        javascript: `const prices = [10, 9, 1, 25]
prices.sort()
console.log(prices)
`,
      },
      right: {
        javascript: `const prices = [10, 9, 1, 25]
prices.sort((a, b) => a - b)
console.log(prices)
`,
      },
    },
    {
      title: 'Returning true or false from a comparator',
      text: '`(a, b) => a > b` returns true or false, never a negative number, so the sort can never be told that a goes first, and false reads as “they are equal”. Some browsers happen to give the right order on some arrays, which hides the mistake. Return a number: `a - b`.',
    },
    {
      title: 'Forgetting that sort changes the array',
      text: '`const sorted = items.sort(...)` does not make a sorted copy: `sorted` and `items` are the same array, now sorted. Code that later needs the original order finds it gone. Sort a copy instead.',
      wrong: {
        javascript: `const arrival = [3, 1, 2]
const sorted = arrival.sort((a, b) => a - b)
console.log(arrival)
`,
      },
      right: {
        javascript: `const arrival = [3, 1, 2]
const sorted = [...arrival].sort((a, b) => a - b)
console.log(arrival)
console.log(sorted)
`,
      },
    },
  ],

  applications: [
    { title: 'Leaderboards with ties', text: 'Sort by score, highest first, and the stable built-in sort keeps players on the same score in the order they finished, which is often exactly the tie-break wanted.' },
    { title: 'Sorting a file list', text: 'A file explorer sorted by name, then sorted again by type, keeps the files of each type in name order, because the second sort is stable.' },
    { title: 'A special sort for special data', text: 'Ten million ages from 0 to 120, or a stream of nearly sorted timestamps, are where counting sort or insertion sort beat the general-purpose sort.' },
  ],

  interview: [
    {
      id: 'choosing-a-sort-scenarios',
      level: 'intermediate',
      type: 'concept',
      question: 'Which sort would you choose for: a million ages; a list that is sorted except for a few new items at the end; records that must keep their order among equals; an array of numbers with very little spare memory?',
      expects:
        'Counting sort for the ages (k = 120 is tiny); insertion sort for the nearly sorted list; merge sort or the built-in stable sort for the records; quick sort with a good pivot for in-place numbers. Each with the reason: range, adaptivity, stability, memory.',
      approach: 'For each case, name the one property that matters most, then the sort that is best at it.',
      steps: [
        'Ages are whole numbers from 0 to about 120: counting sort, O(n + k), no comparisons.',
        'A nearly sorted list: insertion sort, close to O(n) because each new item slides only a short way.',
        'Equal records must keep their order: a stable sort, merge sort or the built-in sort.',
        'Little memory: quick sort, in place, with a middle or random pivot to avoid the quadratic worst case.',
      ],
      why: 'Every sort trades something: speed on certain shapes of data against memory, stability or guarantees. The scenario tells you which trade is cheap.',
      alternatives: ['In JavaScript the built-in sort is a sound answer to the second and third cases too, since it is stable and adaptive.'],
      hints: ['What is special about the values in the first case?', 'Which sort does almost no work on nearly sorted data?'],
      followUps: ['What if the ages had to keep people in the order they signed up?', 'When would you still pick merge sort over the built-in sort?'],
    },
    {
      id: 'choosing-a-sort-two-keys',
      level: 'intermediate',
      type: 'coding',
      question:
        'Sort pupils stored as [name, grade] by grade, lowest first, and by name, A to Z, among pupils with the same grade. Write it as a function `sortPupils(pupils)` that returns the sorted array.',
      expects:
        'One comparator: subtract the grades, and if they are equal, compare the names with < and >. Or sort by name first and then by grade, relying on stability. O(n log n) comparator calls.',
      approach: 'A comparator only needs to decide one pair at a time: decide by grade, and fall back to the name.',
      steps: [
        'Compare the grades: if they differ, return their difference.',
        'If the grades are equal, compare the names.',
        'Return -1 if a’s name comes first, 1 if b’s does, and 0 if they are the same.',
      ],
      code: {
        javascript: `function sortPupils(pupils) {
  return pupils.sort((a, b) => {
    if (a[1] !== b[1]) {
      return a[1] - b[1]
    }
    if (a[0] < b[0]) {
      return -1
    }
    if (a[0] > b[0]) {
      return 1
    }
    return 0
  })
}

const pupils = [['Cara', 2], ['Ben', 1], ['Ava', 2], ['Dev', 1]]
console.log(sortPupils(pupils).map((pupil) => pupil[0]).join(', '))
`,
      },
      why: 'The comparator gives a full answer for every pair, grade first and name second, so the sort can put everything in the wanted order in one go.',
      complexity: { time: 'O(n log n) comparator calls.', space: 'O(n) inside the built-in sort.' },
      alternatives: ['Sort by name, then sort by grade: the stable second sort keeps names in order within each grade.', 'Use `a[0].localeCompare(b[0])` to compare names as a dictionary would, including accented letters.'],
      hints: ['When should the names matter at all?', 'What must a comparator return?'],
      followUps: ['How would you sort by grade, highest first, then by name?', 'Why does sorting twice work only with a stable sort?'],
      run: {
        kind: 'function',
        functionName: 'sortPupils',
        starter: {
          javascript: `function sortPupils(pupils) {
  // Return the pupils sorted by grade, lowest first, then by name, A to Z.
  return pupils
}
`,
        },
        tests: [
          {
            args: [[['Cara', 2], ['Ben', 1], ['Ava', 2], ['Dev', 1]]],
            returns: [['Ben', 1], ['Dev', 1], ['Ava', 2], ['Cara', 2]],
          },
          { args: [[]], returns: [] },
          { args: [[['Zed', 3]]], returns: [['Zed', 3]] },
          { args: [[['Bo', 2], ['Al', 2], ['Bo', 1]]], returns: [['Bo', 1], ['Al', 2], ['Bo', 2]] },
          { args: [[['Ann', 10], ['Ann', 9]]], returns: [['Ann', 9], ['Ann', 10]] },
        ],
      },
    },
    {
      id: 'choosing-a-sort-trap',
      level: 'beginner',
      type: 'debugging',
      question: 'This should print the times in ascending order. What does it print, and how do you fix it?',
      snippet: {
        javascript: `const times = [100, 25, 3, 7]
times.sort()
console.log(times)
`,
      },
      expects: 'It prints [100, 25, 3, 7]: without a comparator the numbers are compared as text, and “100” < “25” < “3” < “7” character by character. The fix is `times.sort((a, b) => a - b)`, which prints [3, 7, 25, 100].',
      approach: 'Ask how sort compares two items when it is given no comparator.',
      steps: ['With no comparator, every item is turned into text.', '“100” starts with 1, “25” with 2, “3” with 3, “7” with 7.', 'As text they are already in order, so nothing moves: it prints [100, 25, 3, 7].', 'Pass `(a, b) => a - b` to compare them as numbers.'],
      code: {
        javascript: `const times = [100, 25, 3, 7]
times.sort((a, b) => a - b)
console.log(times)
`,
      },
      why: 'The comparator replaces the default text comparison with a numeric one, so 3 comes before 25 because 3 − 25 is negative.',
      complexity: { time: 'O(n log n) comparator calls, the same as before the fix.', space: 'O(n) inside the built-in sort.' },
      alternatives: ['`times.toSorted((a, b) => a - b)` returns a sorted copy and leaves `times` as it was, in browsers since 2023.'],
      hints: ['How does sort compare items when it has no comparator?', 'Which comes first as text, “100” or “25”?'],
      followUps: ['How would you sort them largest first?', 'Is the default ever the right choice?'],
    },
    {
      id: 'choosing-a-sort-nearly-sorted',
      level: 'advanced',
      type: 'complexity',
      question:
        'Readings arrive almost in order: every item of an array of n numbers is at most 3 places away from where it belongs once sorted. You sort it with this insertion sort. How does the time grow with n, and how much extra memory does it need?',
      snippet: {
        javascript: `function insertionSort(items) {
  for (let i = 1; i < items.length; i++) {
    const card = items[i]
    let j = i - 1
    while (j >= 0 && items[j] > card) {
      items[j + 1] = items[j]
      j = j - 1
    }
    items[j + 1] = card
  }
  return items
}

console.log(insertionSort([3, 1, 2, 4, 7, 5, 6, 8]))
`,
      },
      expects:
        'O(n) time and O(1) extra memory. Insertion sort’s work for an item is how far it slides back, and an item only slides past items that belong after it, which all start within a few places of it. So each item makes at most 3 shifts, and the total is at most about 3n. A strong candidate adds that the same sort is O(n²) on data in random order: the promise about the data is what makes it linear.',
      approach:
        'Insertion sort’s cost is its number of shifts. Ask how far one item can slide back when no item starts more than 3 places from its place.',
      steps: [
        'Insertion sort takes each item in turn and slides it back past the bigger items before it.',
        'An item only slides past items that belong after it. When no item is more than 3 places from where it belongs, at most 3 such items can be in front of it.',
        'So each item makes at most 3 shifts and 4 comparisons, whatever n is.',
        'n items, each with a fixed amount of work: O(n), linear time.',
        'It sorts in place, with one held item and two counters: O(1), constant extra memory.',
      ],
      why: 'Insertion sort is adaptive: its inner loop stops at the first item that is not bigger. When the data promises that no item is far from its place, every inner loop is short, and only the outer loop grows with n.',
      complexity: { time: 'O(n): at most 3 shifts for each item.', space: 'O(1) extra: one held item and two counters.' },
      answer: { time: 'linear', space: 'constant' },
      alternatives: [
        'Merge sort also sorts it, but it does about n × log₂ n work whatever the order and needs O(n) extra memory, so here it is the slower choice.',
      ],
      hints: [
        'What decides how much work insertion sort does for one item?',
        'How far back can an item slide when every item starts at most 3 places from where it belongs?',
        'At most 3 shifts for each item: what does that add up to for n items?',
      ],
      followUps: ['What if items could be up to k places away, for any k?', 'Which arrangement of n items makes this insertion sort slowest?'],
    },
  ],

  exercises: [
    {
      id: 'choosing-a-sort-by-length',
      title: 'Shortest words first',
      level: 'beginner',
      kind: 'function',
      functionName: 'byLength',
      prompt: [
        'Write a function `byLength(words)` that returns a new array of the words sorted by length, shortest first.',
        'Words of the same length must keep the order they were given in. Do not change the array you are given.',
      ],
      examples: [{ input: "byLength(['pear', 'fig', 'kiwi', 'banana'])", output: "['fig', 'pear', 'kiwi', 'banana']" }],
      constraints: ['Return a new array.', 'Equal lengths keep their original order.'],
      starter: {
        javascript: `function byLength(words) {
  return [...words]
}
`,
      },
      tests: [
        { args: [['pear', 'fig', 'kiwi', 'banana']], returns: ['fig', 'pear', 'kiwi', 'banana'] },
        { args: [[]], returns: [] },
        { args: [['ccc', 'a', 'bb']], returns: ['a', 'bb', 'ccc'] },
        { args: [['dog', 'cat', 'ox']], returns: ['ox', 'dog', 'cat'] },
      ],
      hints: ['Copy the array with [...words].', 'The comparator can subtract the two lengths.', 'The built-in sort is stable, so equal lengths stay in order by themselves.'],
      solutions: [
        {
          title: 'A copy and a comparator',
          code: {
            javascript: `function byLength(words) {
  return [...words].sort((a, b) => a.length - b.length)
}
`,
          },
          explanation:
            'Sorting a copy leaves the original alone. The comparator returns a negative number when a is shorter, so shorter words go first, and 0 for equal lengths, which a stable sort turns into “keep their order”.',
          complexity: { time: 'O(n log n) comparisons.', space: 'O(n) for the copy.' },
        },
      ],
    },
    {
      id: 'choosing-a-sort-top-three',
      title: 'The podium',
      level: 'beginner',
      kind: 'function',
      functionName: 'podium',
      prompt: [
        'Write a function `podium(scores)` that returns the three highest scores, highest first, without changing the array it is given.',
        'If there are fewer than three scores, return them all, highest first.',
      ],
      examples: [
        { input: 'podium([40, 95, 70, 88, 12])', output: '[95, 88, 70]' },
        { input: 'podium([5, 9])', output: '[9, 5]' },
      ],
      constraints: ['Do not change the array you are given.', 'Compare as numbers, not as text.'],
      starter: {
        javascript: `function podium(scores) {
  return [...scores].sort().slice(0, 3)
}
`,
      },
      tests: [
        { args: [[40, 95, 70, 88, 12]], returns: [95, 88, 70] },
        { args: [[5, 9]], returns: [9, 5] },
        { args: [[]], returns: [] },
        { args: [[100, 9, 25, 3]], returns: [100, 25, 9] },
        { args: [[7, 7, 7, 7]], returns: [7, 7, 7] },
      ],
      hints: ['Sort a copy, largest first.', '(a, b) => b - a puts bigger numbers first.', 'slice(0, 3) takes at most the first three.'],
      solutions: [
        {
          title: 'Sort a copy, largest first, and take three',
          code: {
            javascript: `function podium(scores) {
  return [...scores].sort((a, b) => b - a).slice(0, 3)
}
`,
          },
          explanation:
            'The copy protects the original order. `b - a` is negative when a is bigger, so bigger scores come first, compared as numbers. `slice(0, 3)` takes the first three, or all of them if there are fewer.',
          complexity: { time: 'O(n log n).', space: 'O(n) for the copy.' },
        },
        {
          title: 'Three rounds of selection',
          code: {
            javascript: `function podium(scores) {
  const copy = [...scores]
  const top = []
  for (let round = 0; round < 3 && copy.length > 0; round++) {
    let best = 0
    for (let i = 1; i < copy.length; i++) {
      if (copy[i] > copy[best]) {
        best = i
      }
    }
    top.push(copy[best])
    copy.splice(best, 1)
  }
  return top
}
`,
          },
          explanation:
            'Only three scores are wanted, so three rounds of finding the largest are enough, as in selection sort. Each round takes the largest remaining score out of the copy. That is about 3n comparisons, less than a full sort on a long array.',
          complexity: { time: 'O(n): three passes.', space: 'O(n) for the copy.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'builtin-sort',
    input: { numbers: [10, 9, 1, 25, 100], comparator: 'none' },
    intro: 'The browser’s own sort, with no comparator, on five numbers. Watch every question it asks, and why each answer is decided by text and not by size.',
  },

  experiment: {
    visualizer: 'sort-compare',
    intro: 'Run two sorts on the same array, side by side. One tick is one operation by each, so the one that needs less work finishes first. Then count both on much bigger arrays.',
    tasks: [
      'Run insertion sort against merge sort on the starting array. Which finishes first? Now count them on bigger arrays: from which size does that change?',
      'Choose an already sorted arrangement and race bubble sort against quick sort. Why does quick sort lose so badly?',
      'Race counting sort against merge sort on random arrays. Where does counting sort’s work go, if not into comparisons?',
      'Find an arrangement where selection sort beats insertion sort, and one where it loses. What makes the difference?',
      'With many duplicates, compare quick sort and merge sort on bigger arrays. What happens to quick sort?',
    ],
  },

  quiz: [
    {
      id: 'choosing-a-sort-quiz-default',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = [8, 30, 4, 200]
items.sort()
console.log(items)
`,
      },
      answer: ['[200, 30, 4, 8]'],
      why: 'With no comparator the items are compared as text: “200” starts with 2, “30” with 3, “4” with 4 and “8” with 8, so that is their order as text.',
    },
    {
      id: 'choosing-a-sort-quiz-ages',
      type: 'choice',
      question: 'You must sort ten million people by age, a whole number from 0 to 120. Which sort does the least work?',
      options: [
        { text: 'Counting sort', correct: true, why: '121 counters and about two passes over ten million items: around twenty million steps, and no comparisons.' },
        { text: 'Merge sort', why: 'About n × log₂ n, roughly 230 million comparisons: correct, but far more work.' },
        { text: 'Insertion sort', why: 'On random ages it is quadratic: about 25 trillion comparisons.' },
        { text: 'Selection sort', why: 'Always about n²/2 comparisons: 50 trillion.' },
      ],
    },
    {
      id: 'choosing-a-sort-quiz-direction',
      type: 'bug',
      question: 'This should print the scores highest first, [95, 70, 40]. It prints [40, 70, 95]. Which line is wrong?',
      code: {
        javascript: `const scores = [70, 95, 40]
scores.sort((a, b) => a - b)
console.log(scores)
`,
      },
      line: 2,
      fixed: {
        javascript: `const scores = [70, 95, 40]
scores.sort((a, b) => b - a)
console.log(scores)
`,
      },
      fixedPrints: ['[95, 70, 40]'],
      why: '`a - b` is negative when a is smaller, which puts smaller scores first. For highest first, `b - a` is negative when a is bigger.',
    },
    {
      id: 'choosing-a-sort-quiz-blank',
      type: 'blank',
      question: 'Fill in the comparator so that the pairs are sorted by their second item, smallest first.',
      code: {
        javascript: `const pupils = [['Ava', 3], ['Ben', 1], ['Cara', 2]]
pupils.sort((a, b) => ___)
console.log(pupils.map((pupil) => pupil[0]).join(', '))
`,
      },
      answers: ['a[1] - b[1]'],
      prints: ['Ben, Cara, Ava'],
      why: 'The comparator compares the grades, at index 1 of each pair, and returns a negative number when a’s grade is smaller.',
    },
    {
      id: 'choosing-a-sort-quiz-stable',
      type: 'choice',
      question: 'A list sorted by name is then sorted by grade. Which kind of sort keeps names in order within each grade?',
      options: [
        { text: 'A stable sort, such as merge sort or JavaScript’s built-in sort', correct: true, why: 'A stable sort keeps items with equal grades in their existing order, which is name order.' },
        { text: 'Any sort, as long as it is fast', why: 'Speed has nothing to do with it. Selection sort and quick sort can reorder equal grades.' },
        { text: 'Quick sort with a random pivot', why: 'Quick sort is not stable, whatever its pivot.' },
      ],
    },
    {
      id: 'choosing-a-sort-quiz-hybrid',
      type: 'choice',
      question: 'Why does a hybrid sort use insertion sort for short stretches?',
      options: [
        { text: 'On a few items insertion sort is faster than merging, and it does little work on stretches already in order.', correct: true, why: 'Merging’s splitting and copying is wasted effort on tiny pieces, and insertion sort is adaptive.' },
        { text: 'Insertion sort makes fewer comparisons than merge sort on large arrays.', why: 'The opposite: on large jumbled arrays it is quadratic.' },
        { text: 'Insertion sort uses less memory than counting.', why: 'Counting sort is not part of it. The point is speed on short pieces.' },
      ],
    },
  ],

  takeaways: [
    'No sort is best everywhere: ask how many items, what arrangement, whether stability matters, how much memory, and what kind of keys.',
    'JavaScript’s sort compares as text unless it is given a comparator; for numbers use (a, b) => a - b, or b - a for descending.',
    'A comparator returns a negative number if a goes first, a positive number if b does, and 0 if neither.',
    'The built-in sort is stable, changes the array in place, and in Chrome is a hybrid of merge sort and insertion sort: O(n log n), adaptive.',
    'Special data deserves a special sort: counting sort for small whole numbers, insertion sort for nearly sorted data.',
  ],

  related: [
    { lesson: 'merge-sort', why: 'The method the built-in sort is built on.' },
    { lesson: 'insertion-sort', why: 'The other half of the hybrid, for short stretches.' },
    { lesson: 'binary-search', why: 'What a sorted array lets you do next.' },
    { module: 'binary-search-patterns', why: 'More ways to use sorted data.' },
  ],
}
