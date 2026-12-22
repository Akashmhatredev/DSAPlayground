// Lesson 1 of "Programming foundations". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'what-is-an-algorithm',
  module: 'foundations',
  title: 'What is an algorithm?',
  summary:
    'An algorithm is a list of exact steps that solves a problem every time, the way a good recipe always makes the same dish.',

  terms: [
    {
      term: 'algorithm',
      meaning: 'A list of exact steps that solves a problem. Followed correctly, it gives the right answer every time.',
    },
    { term: 'input', meaning: 'What an algorithm is given to work on, such as the numbers you want added up.' },
    { term: 'output', meaning: 'What an algorithm hands back when it finishes: the answer.' },
    {
      term: 'list',
      meaning: 'Several items kept in order. In code a list is written between square brackets, like `[4, 9, 2]`.',
    },
    { term: 'code', meaning: 'Steps written in a language that a computer can follow.' },
    { term: 'program', meaning: 'A complete piece of code that a computer can run from start to finish.' },
  ],

  intro: [
    "You already follow algorithms every day. Tying your shoelaces, making a cup of tea, following directions to a friend's house: each one is a set of steps that you do in order, and at the end the job is done.",
    'An **algorithm** is exactly that: a list of exact steps that solves a problem. The word sounds technical, but the idea is not. If you can write down how to do something so clearly that someone else could follow it without asking you a single question, you have written an algorithm.',
    'This matters because a computer cannot guess what you mean. It does precisely what it is told, one step at a time, and nothing more. Everything a computer does, from showing this page to finding the quickest route on a map, is an algorithm that somebody wrote down first.',
  ],

  why: [
    'People are good at filling in gaps. If a friend says “grab the biggest box”, you look around, compare the boxes by eye and pick one. You never think about how you did it.',
    'A computer has no such instinct. It can look at one thing at a time, remember a few things, and compare two things. That is nearly all. To get it to find the biggest of a million numbers, someone has to break the job into steps that small.',
    'Algorithms exist to bridge that gap. They turn a goal (“find the biggest number”) into steps so small and so clear that a machine with no common sense can carry them out. The reward is speed: once the steps are written, a computer can follow them millions of times a second, on a list of any length, without ever getting bored or making a slip.',
  ],

  analogy: [
    'Think of a recipe. It lists what you start with (the ingredients), then the steps in order, and it tells you what you end up with (the dish).',
    'An algorithm has the same three parts. What it starts with is its **input**. What it ends up with is its **output**. In between are the steps.',
    'A good recipe is exact. “Bake at 180 degrees for 25 minutes” can be followed by anyone. “Bake until it looks done” cannot: it relies on the cook already knowing what done looks like. A computer is the cook who knows nothing, so every step of an algorithm has to be of the first kind.',
    'And a good recipe ends. If a step said “keep stirring” and never said when to stop, you would stir for ever. An algorithm must always reach its last step.',
  ],

  beginner: [
    'Here is a problem: you are handed a **list** of numbers, and you must find the largest one. A list is simply several items kept in order. Try it on this one: 4, 9, 2, 7.',
    'You probably spotted 9 at a glance. But imagine the list has a thousand numbers and you can only see one at a time, as if each were written on a card in a face-down pile. Now you need a method. Here is one:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Turn over the first card. Remember its number as the largest so far.',
        'Turn over the next card.',
        'If its number is bigger than the largest so far, forget the old number and remember this one instead.',
        'If there are cards left, go back to step 2.',
        'When no cards are left, the number you are remembering is the answer.',
      ],
    },
    'That is an algorithm. Follow it on 4, 9, 2, 7 and watch what you are remembering:',
    {
      type: 'table',
      caption: 'The method followed on the list 4, 9, 2, 7',
      head: ['Card turned over', 'Bigger than the largest so far?', 'Largest so far'],
      rows: [
        ['4', 'It is the first card', '4'],
        ['9', 'Yes: 9 is bigger than 4', '9'],
        ['2', 'No', '9'],
        ['7', 'No', '9'],
      ],
    },
    'The answer is 9. Notice what makes this a good algorithm:',
    {
      type: 'list',
      items: [
        '**Every step is exact.** Two people following it would do exactly the same thing.',
        '**It works for any list.** Ten numbers or ten million, the steps do not change.',
        '**It always finishes.** Each time round, one more card is used up, so the pile must run out.',
      ],
    },
    'To make a computer do this, the steps have to be written in a language it understands. Steps written that way are **code**, and a complete piece of code that a computer can run from start to finish is a **program**. You will see the code for this algorithm further down, and by the end of this topic you will be able to read every line of it.',
  ],

  technical: [
    'More precisely, an algorithm is a finite sequence of unambiguous steps that takes some input, produces some output, and stops. Each word in that sentence is doing a job:',
    {
      type: 'list',
      items: [
        '**Finite** means the list of steps has an end, and following it reaches that end. A method that can run for ever is not an algorithm.',
        '**Unambiguous** means each step can be read in only one way.',
        '**Input** and **output** say what the algorithm is given and what it must hand back. “Given a list of numbers, hand back the largest” is a full statement of the problem.',
      ],
    },
    'An algorithm is correct when it gives the right output for every input it is allowed to receive, not just the ones you happened to try. The unusual inputs matter most: a list with one number, a list where every number is the same, a list where the largest comes first or last. The card method handles all of these. It does not handle an empty list, because step 1 needs a first card, so a complete version would say what to do then.',
    'An algorithm is also separate from the language it is written in. The card method above is the algorithm. It can be written as code in JavaScript, which is the language used on this site, or in any other programming language, and it is still the same algorithm. Learn the idea once and you can use it anywhere.',
    'Finally, one problem can have many algorithms. Some take far fewer steps than others to reach the same answer. Much of what you will learn here is how to tell a quick algorithm from a slow one before you ever run it.',
  ],

  figures: [
    {
      figure: 'input-steps-output',
      caption:
        'An algorithm takes an input, follows its steps in order, and hands back an output. Here the input is a list of four numbers and the output is the largest of them.',
    },
  ],

  walkthrough: {
    intro:
      'You have not learned to read code yet, and you are not expected to here. Just notice that each plain step from the card method became a line or two of code. The next lessons explain every word.',
    code: {
      javascript: `const numbers = [4, 9, 2, 7]
let largest = numbers[0]

for (const number of numbers) {
  if (number > largest) {
    largest = number
  }
}

console.log(largest)
`,
    },
    steps: [
      { lines: [1], text: 'The input: the list of numbers we were given, between square brackets.' },
      {
        lines: [2],
        text: 'Remember the first number as the largest so far. `numbers[0]` means the first item in the list: computers number the items starting from 0.',
      },
      { lines: [4], text: 'Go through the numbers one at a time, from the first to the last.' },
      {
        lines: [5, 7],
        text: 'For each one, ask: is it bigger than the largest so far? If it is, it becomes the new largest so far.',
      },
      {
        lines: [10],
        text: 'No numbers are left, so show the answer. `console.log` prints whatever is between its brackets. This is the output.',
      },
    ],
    output: ['9'],
  },

  complexity: {
    time: {
      summary: 'The work grows in step with the list: every number is looked at exactly once.',
      best: 'No list is a lucky one. Whatever order the numbers come in, every one of them gets a look.',
      average:
        'A list of 100 numbers takes 100 looks. There is no shortcut, because any number you skipped might have been the largest.',
      worst:
        'The same as every other case. Even when the largest number comes first, the method must still check all the others to be sure.',
      why: [
        'One way to judge an algorithm is to count how much work it does. Here the work is easy to count: one look at each number, and one check against the largest so far.',
        'So the work grows exactly as fast as the list does. Double the list and you double the work. That is a fair price, because no method can find the largest number without looking at every number at least once.',
        'The next topic, on measuring work and memory, turns this kind of counting into a proper tool.',
      ],
    },
    space: {
      summary: 'Almost none: one remembered number, however long the list is.',
      why: [
        'Apart from the list itself, the method remembers a single thing: the largest number so far. A list of ten numbers and a list of ten million both need just that one extra slot.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Anyone, or any computer, can follow it and get the same answer.',
      'It can be checked: you can try it on small examples before trusting it on big ones.',
      'It can be reused for every input of the same kind, however large.',
      'It can be measured and compared with other methods for the same problem.',
    ],
    cons: [
      'Writing exact steps takes more effort than giving a rough description.',
      'It only does what it was designed for: a method for finding the largest number will not put a list in order.',
      'An exact wrong step is followed exactly. A computer will not notice that the plan makes no sense.',
    ],
  },

  mistakes: [
    {
      title: 'Leaving a step vague',
      text: '“Sort out the numbers” or “pick a good one” feels like a step, but two people would do two different things. A step is exact only when everyone who follows it does precisely the same thing. If you find yourself writing “somehow” or “as needed”, that step is hiding several smaller steps.',
    },
    {
      title: 'Forgetting the unusual inputs',
      text: 'A method tested only on a tidy example often breaks on an odd one. Before trusting an algorithm, ask what happens with nothing (an empty list), with one item, with items that are all the same, and with the answer sitting first or last.',
    },
    {
      title: 'Steps that never finish',
      text: '“Start at 0 and keep adding 2 until you reach 7” never ends: the count goes 0, 2, 4, 6, 8 and sails past 7. Every repeating step needs a stopping rule that is certain to come true.',
    },
  ],

  applications: [
    {
      title: 'Finding a route',
      text: 'A map app works out a quick way from where you are to where you are going. It follows an algorithm that compares possible routes step by step, far faster than a person could.',
    },
    {
      title: 'Putting things in order',
      text: 'When a shop page shows products from cheapest to dearest, or your photos appear newest first, a sorting algorithm has just rearranged the whole list.',
    },
    {
      title: 'Searching',
      text: 'Entering a name into your contacts and seeing matches appear is a searching algorithm at work, checking the entries against the letters you entered.',
    },
    {
      title: 'Instructions for people',
      text: 'Recipes, knitting patterns, the rules for long division and the steps for assembling flat-pack furniture are all algorithms meant for people instead of computers.',
    },
  ],

  interview: [
    {
      id: 'what-is-an-algorithm-define',
      level: 'beginner',
      type: 'concept',
      question: 'What is an algorithm, and how is it different from a program?',
      expects:
        'A clear definition in your own words, the properties that make something an algorithm (exact steps, an end, the right answer for every allowed input), and the point that an algorithm is an idea while a program is that idea written in a particular language.',
      approach:
        'Start from an everyday example such as a recipe, then give the definition, then draw the line between the idea and the code. Interviewers ask this to hear whether you can explain a basic idea simply.',
      steps: [
        'Define it: a list of exact steps that solves a problem.',
        'Name what it works on and what it hands back: its input and its output.',
        'Give the properties: every step has one meaning, the steps come to an end, and the answer is right for every allowed input.',
        'Separate it from a program: the algorithm is the method, and a program is the method written as code in one particular language.',
      ],
      why: 'The answer shows you understand that the method comes first and the code second. The same algorithm can be written in many languages, and a program can be full of code yet contain a poor algorithm.',
      alternatives: [],
      hints: [
        'Think of a recipe: what does it start with, what does it end with, and what is in between?',
        'What would have to be true of the steps for a machine with no common sense to follow them?',
      ],
      followUps: [
        'Can two different algorithms solve the same problem? How would you choose between them?',
        'Give an example of instructions that are not an algorithm, and say why.',
      ],
    },
    {
      id: 'what-is-an-algorithm-smallest',
      level: 'beginner',
      type: 'scenario',
      question: 'Describe, in plain steps, how to find the smallest number in a list.',
      expects:
        'Exact steps that look at every number once, keep hold of the smallest seen so far, and say what the answer is at the end. Strong answers also mention what should happen if the list is empty.',
      approach:
        'Do it by hand on a short list first and notice what you keep in your head while you go. That thing you keep in your head is the heart of the method.',
      steps: [
        'Take the first number and remember it as the smallest so far.',
        'Look at each of the remaining numbers in turn.',
        'Whenever a number is smaller than the smallest so far, remember that number instead.',
        'When every number has been looked at, the remembered number is the answer.',
        'If the list was empty there is no first number, so say up front that the method needs at least one number.',
      ],
      why: 'At every moment the remembered number is the smallest of the numbers looked at so far. Once all of them have been looked at, it is the smallest of the whole list.',
      complexity: {
        time: 'One look at each number, so the work grows in step with the list.',
        space: 'One remembered number, whatever the length of the list.',
      },
      alternatives: [
        'Put the whole list in order from smallest to largest and take the first number. It works, but ordering a list is far more work than one pass through it.',
      ],
      hints: ['How would you find the largest? What single word changes?', 'What do you need to remember as you go?'],
      followUps: [
        'How would you find the smallest and the largest in the same pass?',
        'What changes if you want the second smallest?',
      ],
    },
    {
      id: 'what-is-an-algorithm-checking',
      level: 'beginner',
      type: 'concept',
      question: 'How would you convince yourself that an algorithm is correct?',
      expects:
        'A method, not a shrug: following the steps by hand on small examples, deliberately choosing awkward inputs, and reasoning about why the steps must give the right answer for every input.',
      approach:
        'Split the answer in two: testing (trying inputs) and reasoning (explaining why it must work). Mention that testing can find a fault but can never prove there are none.',
      steps: [
        'Follow the steps by hand on a small, ordinary input and check the answer.',
        'Try the awkward inputs: nothing at all, a single item, items that are all the same, and the answer in the first or last place.',
        'Explain in a sentence what stays true after every step. For finding the largest: the remembered number is the largest of the numbers seen so far.',
        'Check that the steps must come to an end, for example because each round uses up one item.',
      ],
      why: 'Small examples catch slips quickly, awkward inputs catch the cases people forget, and the one-sentence explanation covers every input at once, including the ones nobody tried.',
      alternatives: [
        'Compare its answers with those of a slower, simpler method that you already trust, across many inputs.',
      ],
      hints: [
        'Which inputs are most likely to break a method?',
        'Trying inputs shows the method works for those inputs. What shows it works for all of them?',
      ],
      followUps: [
        'Which awkward inputs would you try on a method that puts a list in order?',
        'If an algorithm passes every test you try, is it definitely correct?',
      ],
    },
  ],

  exercises: [
    {
      id: 'what-is-an-algorithm-count-big',
      title: 'Count the big numbers',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'Write an algorithm, in plain numbered steps, that counts how many numbers in a list are bigger than 10.',
        'Write it so exactly that a friend could follow it on a list of any length without asking you anything.',
      ],
      examples: [
        { input: '4, 15, 10, 22', output: '2', note: 'Only 15 and 22 are bigger than 10. The number 10 itself is not.' },
        { input: '3, 8', output: '0' },
      ],
      constraints: ['The list may be empty. The answer is then 0.'],
      hints: [
        'What do you need to remember as you go through the list?',
        'What should that remembered number be before you have looked at anything?',
        'What exactly happens when a number is 10?',
      ],
      solutions: [
        {
          title: 'Keep a running count',
          steps: [
            'Remember the number 0. This is the count so far.',
            'Look at each number in the list in turn.',
            'If the number is bigger than 10, add 1 to the count so far.',
            'When every number has been looked at, the count so far is the answer.',
          ],
          explanation:
            'The count starts at 0 because before looking at anything you have found nothing. That also makes the empty list work with no extra step: nothing is looked at, so the answer stays 0. “Bigger than 10” leaves out 10 itself, which is why 4, 15, 10, 22 gives 2.',
          complexity: { time: 'One look at each number.', space: 'One remembered count.' },
        },
      ],
    },
    {
      id: 'what-is-an-algorithm-break-it',
      title: 'Break the method',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'Someone suggests this method for finding the largest number in a list:',
        {
          type: 'list',
          ordered: true,
          items: [
            'Remember the number 0 as the largest so far.',
            'Look at each number in turn. If it is bigger than the largest so far, remember it instead.',
            'When no numbers are left, the remembered number is the answer.',
          ],
        },
        'It gives the right answer for 4, 9, 2, 7. Find a list for which it gives the wrong answer, say why, and fix the method.',
      ],
      examples: [{ input: '4, 9, 2, 7', output: '9', note: 'The method is right here.' }],
      constraints: [],
      hints: [
        'The method starts by remembering a number that might not be in the list at all.',
        'Which numbers are smaller than 0?',
      ],
      solutions: [
        {
          title: 'Start from the first number, not from 0',
          steps: [
            'A list that breaks it: -5, -2, -9. Every number is below 0, so nothing ever replaces the 0, and the method answers 0, which is not even in the list.',
            'The fault is in step 1: it assumes that 0 is no bigger than the real answer.',
            'The fix: remember the first number in the list as the largest so far, then carry on as before.',
          ],
          explanation:
            'A starting point has to be something that is certain to be right. The first number in the list always is, because the largest number can never be smaller than it. A made-up starting number such as 0 only works while the list happens to contain something bigger.',
          complexity: { time: 'One look at each number, as before.', space: 'One remembered number, as before.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'largest-steps',
    input: { numbers: [4, 9, 2, 7] },
    intro:
      'Here is the card method being followed for real, one step at a time. Press Play, or use Forward and Back to go at your own pace. Watch what is being remembered.',
  },

  experiment: {
    visualizer: 'largest-steps',
    intro:
      'Now choose the numbers yourself. The steps never change; only what they do with your numbers does. Try to say what will happen before you press Play.',
    tasks: [
      'Put the largest number first. How many times does the remembered number change?',
      'Put the numbers in order from smallest to largest. How many times does it change now?',
      'Use a list where every number is the same.',
      'Use a single number. Which steps are skipped?',
      'Use negative numbers only. Does the method still give the right answer?',
    ],
  },

  quiz: [
    {
      id: 'what-is-an-algorithm-quiz-which',
      type: 'choice',
      question: 'Which of these is an algorithm?',
      options: [
        {
          text: 'A recipe that lists exact steps in order and says when to stop.',
          correct: true,
          why: 'It has exact steps, they come in order, and it ends. That is what makes something an algorithm.',
        },
        {
          text: 'The wish to have a list of names in order.',
          why: 'That is a goal. An algorithm is the steps that reach a goal, not the goal itself.',
        },
        {
          text: 'The numbers 4, 9, 2 and 7.',
          why: 'Those are an input: what an algorithm is given to work on.',
        },
        {
          text: '“Stir until it feels right.”',
          why: 'Two people would stop at different moments. A step of an algorithm can be read in only one way.',
        },
      ],
    },
    {
      id: 'what-is-an-algorithm-quiz-order',
      type: 'order',
      question: 'Put the steps for finding the largest number in a list into the right order.',
      steps: [
        'Remember the first number as the largest so far.',
        'Look at the next number.',
        'If it is bigger than the largest so far, remember it instead.',
        'Go back and do the same for every number that is left.',
        'The number you are remembering is the answer.',
      ],
      why: 'There has to be something to remember before anything can be checked against it, each number is looked at before it is judged, and the answer can only be given once no numbers are left.',
    },
    {
      id: 'what-is-an-algorithm-quiz-remember',
      type: 'choice',
      question:
        'The “largest so far” method is followed on the list 3, 8, 5. What is being remembered just after the 5 has been looked at?',
      options: [
        {
          text: '8',
          correct: true,
          why: 'After 3 it remembers 3, after 8 it remembers 8, and 5 is not bigger than 8, so it keeps remembering 8.',
        },
        { text: '5', why: '5 was the last number looked at, but it is not bigger than 8, so it does not replace it.' },
        { text: '3', why: '3 was remembered first, but 8 is bigger and replaced it.' },
        { text: '16', why: 'The method never adds numbers together. It only ever remembers one number from the list.' },
      ],
    },
    {
      id: 'what-is-an-algorithm-quiz-bug',
      type: 'bug',
      question:
        'These steps are meant to count how many numbers in a list are bigger than 10. One step is wrong. Which one?',
      steps: [
        'Remember the number 1 as the count so far.',
        'Look at each number in the list in turn.',
        'If the number is bigger than 10, add 1 to the count so far.',
        'When every number has been looked at, the count so far is the answer.',
      ],
      line: 1,
      why: 'Before anything has been looked at, nothing has been found, so the count must start at 0. Starting at 1 makes every answer one too big, and gives 1 for an empty list.',
    },
    {
      id: 'what-is-an-algorithm-quiz-try',
      type: 'choice',
      question:
        'A method for finding the largest number has only ever been tried on the list 4, 9, 2, 7. Which is the most useful thing to try next?',
      options: [
        {
          text: 'An empty list, and a list with a single number.',
          correct: true,
          why: 'Methods break on the unusual inputs that nobody thought about. Those are the ones worth trying first.',
        },
        {
          text: 'The list 4, 9, 2, 8.',
          why: 'That is almost the list already tried. It is very unlikely to show anything new.',
        },
        {
          text: 'The same list again.',
          why: 'An algorithm gives the same output for the same input every time, so this shows nothing.',
        },
        {
          text: 'A list of five ordinary numbers.',
          why: 'It would probably work, but ordinary inputs are the least likely to reveal a fault.',
        },
      ],
    },
  ],

  takeaways: [
    'An algorithm is a list of exact steps that solves a problem and always finishes.',
    'It takes an input and hands back an output.',
    'A good algorithm works for every allowed input, including the unusual ones.',
    'Code is an algorithm written in a language a computer can follow.',
    'One problem can have several algorithms. Counting the work each one does lets you compare them.',
  ],

  related: [
    {
      lesson: 'variables-and-values',
      why: 'How a program remembers things, such as “the largest so far”.',
    },
    { module: 'complexity', why: 'How to measure the work an algorithm takes.' },
    { module: 'searching', why: 'Algorithms for finding one item among many.' },
  ],
}
