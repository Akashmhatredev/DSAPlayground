// Lesson 3 of "Competitive programming fundamentals". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'contest-habits',
  module: 'competitive-programming',
  title: 'Contest habits: test against brute force',
  summary:
    'Check a fast solution against a slow, obviously right one on many small random inputs until they disagree, and know the traps: numbers past 2⁵³, careless reading, off-by-one errors and edge cases.',

  terms: [
    {
      term: 'stress testing',
      meaning:
        'Checking a fast solution against a slow one that is surely right, on many small random inputs, until the two disagree or many tests in a row agree.',
    },
  ],

  intro: [
    'Your solution passes the examples in the problem. You submit it, and it fails on a hidden test you cannot see. That is one of the most common ways to lose time in a contest, and the habits in this lesson are how to avoid it.',
    'The main habit is to test your fast solution against a slow one you trust, on many small random inputs. The others are smaller: a number trap that JavaScript sets, reading the input with care, and the edge cases hidden tests are made of.',
  ],

  why: [
    'The examples in a problem are few and friendly. Hidden tests include the smallest input and the largest, every number equal, every number negative, answers too big to hold. A solution that is right on the examples can be wrong on any of those.',
    'Finding the bug by staring is slow, because you wrote the code and it looks right to you. A program that hunts for a failing input is quicker and never gets tired, and once you hold a small input that fails, the bug is usually easy to see.',
  ],

  analogy: [
    'In chess with a timer, a strong player who has found a good move does not play it at once. They spend a few seconds on the opponent’s most dangerous replies: checks, captures, threats. A blunder found before the move costs seconds; a blunder found after it can cost the game.',
    'Testing before you submit is that check. In many contests a wrong submission adds a penalty, and a test that finds the blunder first costs nothing but a little time. The clock still matters, so the check is a quick one: a slow solution you trust and a loop of random inputs, written in a few minutes.',
  ],

  beginner: [
    'Start with a trap that is not your fault. A JavaScript number holds whole numbers exactly only up to 2⁵³, which is 9,007,199,254,740,992. Past that it keeps only about the first sixteen digits, and the rest are rounded away. You met the limit with hash functions, as `Number.MAX_SAFE_INTEGER`, which is 2⁵³ − 1.',
    'Say a problem asks for 20 to the power 30, mod 1000. 20³⁰ is 2³⁰ × 10³⁰, so it ends in thirty zeros and the answer is 0. Here is the obvious code, using `**`, JavaScript’s sign for a power:',
    {
      type: 'code',
      code: {
        javascript: `console.log(20 ** 30)
console.log(20 ** 30 % 1000)
`,
      },
      caption: 'Prints 1.073741824e+39, then 544.',
    },
    '1.073741824e+39 means 1.073741824 × 10³⁹: JavaScript kept the first digits of a 40-digit number and rounded away the rest. The remainder of that rounded number is 544, which is simply wrong, and nothing warned you.',
    'The fix is the modular arithmetic of the last lesson: take % 1000 after every multiplication, so that no number ever passes 1000 × 1000.',
    {
      type: 'code',
      code: {
        javascript: `let result = 1
for (let i = 0; i < 30; i++) {
  result = (result * 20) % 1000
}
console.log(result)
`,
      },
      caption: 'Prints 0.',
    },
    'Fast exponentiation does the same in 9 multiplications instead of 30, as the demonstration shows. With mod 1000 every product stays below a million. With mod 1,000,000,007, though, a product of two remainders can be near 10¹⁸, far past 2⁵³, and the rounding comes back.',
    'For that, JavaScript has `BigInt`: whole numbers of any size, written with an n on the end, such as `20n`. They stay exact however big they get, but they are slower, and cannot be mixed with ordinary numbers in one sum. `String` turns one into text without its n.',
    {
      type: 'code',
      code: {
        javascript: `console.log(String(20n ** 30n % 1000n))
console.log(String(123456789n * 987654321n % 1000000007n))
console.log((123456789 * 987654321) % 1000000007)
`,
      },
      caption: 'Prints 0, then 259106859, then 259106854.',
    },
    'The last two lines should agree. They differ in the last digit, because the ordinary product, about 1.2 × 10¹⁷, was rounded before its remainder was taken.',
    'Now the main habit. **Stress testing** checks a fast solution against a slow one that is surely right, on many small random inputs, until the two disagree. It has four parts:',
    {
      type: 'list',
      ordered: true,
      items: [
        'The fast solution: the one you want to submit.',
        'A slow solution: brute force, so simple that it is obviously right.',
        'A maker of small random inputs, started from a seed, so that the same seed always makes the same inputs.',
        'A loop that runs both on each input and stops at the first disagreement, printing it.',
      ],
    },
    'This lesson’s walkthrough is a stress test for finding the largest sum of a stretch of numbers next to each other. The fast way reads the numbers once, keeping the best sum of a stretch that ends at the current number. The slow way adds up every stretch. The fast one has a bug: it starts its best at 0, so on the single number -5, whose largest sum is -5, it answers 0.',
    'With seed 7, the stress test finds that at its fifth test, an input of one number. Small inputs are the point: a failing input of one to five numbers can be checked by hand, and the slow solution is quick on it. Random inputs try cases you did not think of, and the seed brings a failure back every time you run it.',
    'A seed can also miss the bug. With seed 39 all 30 tests pass, because none of them has only negative numbers. A stress test that passes has found no disagreement; it has not proved anything. Run more tests and several seeds, and make sure the maker can produce the awkward cases.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the clock',
      text: 'Checking the opponent’s replies does not prove a move is good; it catches the blunders you can spot in a few seconds. A stress test is the same: quick, cheap, and very good at catching what a person misses, without promising that nothing is left.',
    },
  ],

  technical: [
    'Numbers. A JavaScript number is stored in 64 bits, 53 of them for its digits, which is why whole numbers are exact up to 2⁵³; `Number.isSafeInteger(x)` says whether x is in range. Products are where it bites: two numbers up to about 9.4 × 10⁷ multiply safely, two up to 10⁹ do not. Sums rarely are: 10⁵ numbers up to 10⁹ add up to at most 10¹⁴. Most fractions are not exact (0.1 + 0.2 is 0.30000000000000004), so keep money in whole cents. And the bitwise operators work on 32 bits, so `1 << 31` is negative.',
    '`BigInt(x)` turns a whole number into a BigInt and `Number(b)` turns it back. `10n + 1` is a TypeError: both sides must be BigInt. Division rounds towards zero, so `7n / 2n` is `3n`. BigInt is much slower than ordinary numbers, so keep ordinary numbers and switch only at the multiplication that needs it.',
    'Stress testing. Keep inputs tiny, a handful of items from -9 to 9, so that brute force is quick and repeated values are likely, and make sure the maker can produce one item, all equal and all negative. When a test fails, the slow solution may be the wrong one, so check the input by hand. And a stress test checks answers, not speed: also run the largest input once and time it.',
    'Templates you keep ready save minutes: code already written and tested, kept in one file to copy from, such as a stress test loop, gcd, a sieve, modPower, union-find and a min-heap, which JavaScript does not have built in.',
    'Reading. Read the input and output formats word by word. The first line often says how many tests follow, positions are often counted from 1 instead of 0, "YES" is not "Yes", and a missing line of output is a wrong answer.',
    'Off-by-one errors, such as `<` for `<=` or a range that should include both ends, are the classic slips. Before submitting, try the edge cases by hand: the smallest and largest n, all values equal, the smallest and largest values, negatives, zeros, and an empty answer.',
  ],

  figures: [
    {
      figure: 'stress-loop',
      caption:
        'One round of a stress test: a small random input goes to both solutions. If they agree, the next input is made. At test 5 the input -5 gets 0 from the fast one and -5 from brute force, so it is printed and the test stops.',
    },
  ],

  walkthrough: {
    intro: 'The stress test from the experiment, with seed 7 and the buggy fast solution. It makes up to 30 small inputs and stops at the first one where the two solutions disagree.',
    code: {
      javascript: `let seed = 7

function random(low, high) {
  seed = (seed * 16807) % 2147483647
  return low + (seed % (high - low + 1))
}

function fastBest(numbers) {
  let best = 0
  let current = 0
  for (const number of numbers) {
    current = Math.max(number, current + number)
    best = Math.max(best, current)
  }
  return best
}

function slowBest(numbers) {
  let best = -Infinity
  for (let i = 0; i < numbers.length; i++) {
    let sum = 0
    for (let j = i; j < numbers.length; j++) {
      sum = sum + numbers[j]
      best = Math.max(best, sum)
    }
  }
  return best
}

let failed = 0
for (let test = 1; test <= 30; test++) {
  const numbers = []
  const size = random(1, 5)
  for (let k = 0; k < size; k++) {
    numbers.push(random(-9, 9))
  }
  const fast = fastBest(numbers)
  const slow = slowBest(numbers)
  if (fast !== slow) {
    console.log('test ' + test + ' fails on ' + numbers.join(' '))
    console.log('fast says ' + fast + ', brute force says ' + slow)
    failed = test
    break
  }
}
if (failed === 0) {
  console.log('all 30 tests passed')
}
`,
    },
    steps: [
      { lines: [1], text: 'The seed. Every random number comes from it, so seed 7 always makes the same tests.' },
      { lines: [30, 31], text: 'failed will hold the number of the first failing test; 0 means none yet. Run up to 30 tests.' },
      { lines: [32, 33], text: 'Each test makes a new list, of 1 to 5 numbers: random(1, 5) picks how many.' },
      { lines: [3, 6], text: 'random moves the seed on: times 16807, then the remainder mod 2147483647. That product stays below 2⁵³, so it is exact. The new seed’s remainder picks a whole number from low to high.' },
      { lines: [34, 36], text: 'Fill the list with numbers from -9 to 9. Test 1 is 2, -1, 9, -9, 4.' },
      { lines: [37], text: 'Run the fast solution on the list.' },
      { lines: [8, 16], text: 'fastBest reads each number once. current is the best sum of a stretch ending here: the number alone, or the number added to the best stretch before it. best keeps the largest current. It starts at 0: the bug.' },
      { lines: [38], text: 'Run the slow solution on the same list.' },
      { lines: [18, 28], text: 'slowBest tries every stretch: each start i and each end j from i on, with a running sum. best starts at -Infinity, so any real sum beats it.' },
      { lines: [39], text: 'For test 1 both say 10, so nothing is printed and the loop moves on. Tests 2, 3 and 4 agree too.' },
      { lines: [39, 41], text: 'Test 5 is the single number -5. slowBest says -5, but fastBest says 0, because no current ever beat the 0 it started with. They differ: print the input and both answers.' },
      { lines: [42, 43], text: 'Remember which test failed and stop: one small failing input is all you need.' },
      { lines: [46, 48], text: 'failed is 5, so "all 30 tests passed" is not printed. With best starting at numbers[0], all 30 agree and this is what prints.' },
    ],
    output: ['test 5 fails on -5', 'fast says 0, brute force says -5'],
  },

  complexity: {
    time: {
      summary: 'O(t × n²) for t tests of at most n numbers: each test runs fastBest, O(n), and slowBest, which adds up every stretch, O(n²). The badges are for one test, in n.',
      best: 'There is no lucky list: slowBest adds up all n × (n + 1) ÷ 2 stretches whatever the numbers are.',
      average: 'About n × n ÷ 2 sums for slowBest, which outweigh the n steps of fastBest.',
      worst: 'The same n × (n + 1) ÷ 2 sums: the work does not depend on the values.',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: [
        'slowBest has a loop inside a loop over the stretches: n + (n − 1) + … + 1 sums.',
        'fastBest and making the input are one pass each, so the brute force decides the cost.',
        'That is why the inputs are kept tiny: at most 5 numbers here, a few hundred sums for all 30 tests.',
      ],
    },
    space: {
      summary: 'One list of at most n numbers at a time, and a few single numbers.',
      growth: 'linear',
      why: ['Each test builds its own list and lets it go; the seed, the two answers and the counters are single numbers.'],
    },
  },

  prosCons: {
    pros: [
      'It finds bugs without you having to guess where they are.',
      'It hands you a small failing input that you can check by hand.',
      'A brute force is usually quick to write, because it does not need to be clever.',
      'A seed makes every failure come back, so you can fix it and run again.',
    ],
    cons: [
      'It needs a brute force you trust, and some problems have none that is easy to write.',
      'Random tests can miss a rare case, as seed 39 does.',
      'It checks answers, not speed: a solution can pass and still be over the time limit.',
    ],
  },

  mistakes: [
    {
      title: 'Trusting a stress test that passed',
      text: 'With seed 39, all 30 tests pass and the bug is still there: no input had only negative numbers. Run several seeds, run more tests, and check that the maker can produce every awkward case.',
    },
    {
      title: 'Multiplying before taking the remainder',
      text: 'Two numbers near 10⁹ multiply to about 10¹⁸, past 2⁵³, so the product is rounded before `%` sees it. Do that one multiplication in BigInt and turn the remainder back into a number.',
      wrong: {
        javascript: `const product = (123456789 * 987654321) % 1000000007
console.log(product)
`,
      },
      right: {
        javascript: `const product = Number((123456789n * 987654321n) % 1000000007n)
console.log(product)
`,
      },
    },
    {
      title: 'A brute force with the same bug',
      text: 'If slowBest also started best at 0, both would answer 0 on -5 and agree. Write the slow solution as differently and as simply as you can, straight from the problem statement.',
    },
  ],

  applications: [
    {
      title: 'Programming contests',
      text: 'When a solution passes the examples but fails a hidden test, contestants write a brute force and a random input maker and let the two run against each other until a small failing input appears.',
    },
    {
      title: 'Property-based testing',
      text: 'Libraries such as QuickCheck for Haskell, Hypothesis for Python and fast-check for JavaScript make random inputs, check a rule on each, and shrink a failing input to a small one.',
    },
    {
      title: 'Checking a faster rewrite',
      text: 'When a slow, trusted function is replaced by a faster one, running both on many inputs and comparing the answers, called differential testing, catches the differences before users do.',
    },
  ],

  interview: [
    {
      id: 'contest-habits-stress',
      level: 'beginner',
      type: 'concept',
      question: 'What is stress testing, and why use small random inputs rather than big ones?',
      expects:
        'Running a fast solution and a slow, obviously right one on many random inputs and comparing answers, stopping at the first difference. Small inputs keep brute force fast, make repeated values and edge cases likely, and give a failing input you can check by hand.',
      approach: 'Name the four parts, then say what each property of the inputs buys you.',
      steps: [
        'Write the fast solution and a brute force that is obviously right.',
        'Make small random inputs from a seed, so failures can be repeated.',
        'Run both on each input; stop and print the input at the first difference.',
        'Small inputs: brute force stays quick and a failure is readable.',
      ],
      why: 'A random search covers cases you did not think of, and a small failing input usually points straight at the bug.',
      alternatives: ['Try every small input in turn, such as every list of up to 4 numbers from -3 to 3, instead of random ones.'],
      hints: ['What do you compare the fast solution with?', 'Why would a failing input of 3 numbers help more than one of 3,000?'],
      followUps: ['What if the stress test passes?', 'What if the brute force is the one that is wrong?'],
    },
    {
      id: 'contest-habits-squares',
      level: 'intermediate',
      type: 'debugging',
      question: 'This should print the sum of the squares mod 1,000,000,007. For [1000000006, 2] the answer is 5, since 1000000006 is -1 mod 1,000,000,007. It prints 999999976. Find the bug and fix it.',
      snippet: {
        javascript: `const MOD = 1000000007

function sumOfSquares(numbers) {
  let total = 0
  for (const x of numbers) {
    total = (total + x * x) % MOD
  }
  return total
}

console.log(sumOfSquares([1000000006, 2]))
`,
      },
      expects:
        '`x * x` is about 10¹⁸, past 2⁵³, so it is rounded before `% MOD` is taken. Square in BigInt: `Number((BigInt(x) * BigInt(x)) % BigInt(MOD))`, then add as before.',
      approach: 'Estimate the size of every value in the loop. Which one can pass 2⁵³?',
      steps: [
        'total stays below MOD, about 10⁹: safe.',
        'x * x can be about 10¹⁸: not exact.',
        'Do just that multiplication in BigInt and turn its remainder back into a number.',
      ],
      code: {
        javascript: `const MOD = 1000000007

function sumOfSquares(numbers) {
  let total = 0
  for (const x of numbers) {
    const square = Number((BigInt(x) * BigInt(x)) % BigInt(MOD))
    total = (total + square) % MOD
  }
  return total
}

console.log(sumOfSquares([1000000006, 2]))
`,
      },
      why: 'BigInt keeps the product exact, and its remainder is below MOD, so it is safe as an ordinary number again.',
      complexity: { time: 'O(n): one pass over the numbers, a fixed amount of work for each.', space: 'O(1): a running total.' },
      alternatives: ['Multiply by doubling, adding and taking the remainder each step, so that nothing passes 2 × MOD.'],
      hints: ['How big can x * x get?', 'What is 2⁵³ roughly?'],
      followUps: ['Why is total + square safe without BigInt?'],
    },
    {
      id: 'contest-habits-checklist',
      level: 'beginner',
      type: 'scenario',
      question: 'What do you check in the last few minutes before you submit a solution?',
      expects:
        'A short routine: the output format exactly, the edge cases by hand, the largest input for time, values that can pass 2⁵³, and a stress test against brute force if there is time; then remove any extra printing.',
      approach: 'Go from what is quickest to check to what takes longest.',
      steps: [
        'Reread the output format: capitals, spaces, one answer per line.',
        'Try the edge cases: the smallest and largest n, equal values, negatives, zeros.',
        'Run the largest allowed input once and see that it finishes in time.',
        'Check that no product passes 2⁵³; stress test against brute force if there is time.',
        'Remove anything printed for debugging.',
      ],
      why: 'Each check costs seconds or minutes, while a wrong submission costs a penalty and the time to find the bug afterwards.',
      complexity: {
        time: 'Minutes, not hours: one run on the largest input checks the growth rate against the time limit, and a stress test keeps its inputs tiny so that the brute force stays quick.',
        space: 'The run on the largest input checks the memory too: what the solution keeps at its fullest moment must fit the limit.',
      },
      alternatives: ['Write the routine down once as your own list and follow the same list before every submission, so that nothing depends on memory under pressure.'],
      hints: [
        'What does a hidden test try that the examples do not?',
        'Think of the ways an answer goes wrong: the format, an edge case, the time, a number too big to be exact. Which quick check catches each one?',
      ],
      followUps: ['Which of these would you skip with two minutes left?'],
    },
    {
      id: 'contest-habits-all-divisors',
      level: 'advanced',
      type: 'complexity',
      question:
        'A problem needs the number of divisors of every whole number from 1 to n, with n up to 10⁶ and a 1 second limit. This code adds 1 to every multiple of every d. How do its time and its memory grow with n, and is it fast enough?',
      snippet: {
        javascript: `function divisorCounts(n) {
  const count = []
  for (let i = 0; i <= n; i++) {
    count.push(0)
  }
  for (let d = 1; d <= n; d++) {
    for (let multiple = d; multiple <= n; multiple += d) {
      count[multiple]++
    }
  }
  return count
}

console.log(divisorCounts(12).slice(1).join(' '))
`,
      },
      expects:
        'O(n log n) time: d = 1 visits n multiples, d = 2 about n ÷ 2, d = 3 about n ÷ 3, and so on, n × (1 + 1/2 + 1/3 + … + 1/n) in all, and that sum grows like log n. For 10⁶ that is about 14 million steps, far inside a budget of about 10⁸. O(n) memory for the counts. The trap is to call it O(n²) because of the loop inside a loop.',
      approach: 'Do not multiply the two loop lengths. Count how many times the inner loop runs for each d, then add those counts up.',
      steps: [
        'For a given d, the inner loop visits d, 2d, 3d, … up to n: about n ÷ d times.',
        'So the total is n ÷ 1 + n ÷ 2 + n ÷ 3 + … + n ÷ n, which is n × (1 + 1/2 + 1/3 + … + 1/n).',
        'The sum 1 + 1/2 + … + 1/n grows like log n: doubling n adds only about 0.7 to it. So the total is O(n log n).',
        'For n = 10⁶ the sum is about 14, so about 14 million steps: fast enough.',
        'The only array is `count`, n + 1 numbers: O(n) memory.',
      ],
      why: 'The inner loop is long only for small d and short for most d, so the loop inside a loop costs far less than n × n. Adding up the real lengths, not the largest one, gives the true count.',
      complexity: {
        time: 'O(n log n): about n × (1 + 1/2 + … + 1/n) steps.',
        space: 'O(n) for the counts.',
      },
      answer: { time: 'linearithmic', space: 'linear' },
      alternatives: [
        'Count the divisors of each number on its own, trying d up to its square root: about 7 × 10⁸ steps for n = 10⁶, several times the budget.',
      ],
      hints: [
        'How many times does the inner loop run when d is 1? When d is 2? When d is n?',
        'Add those up: n ÷ 1 + n ÷ 2 + … + n ÷ n. Take n out as a factor.',
        '1 + 1/2 + 1/3 + … + 1/n grows like log n, so the total is n log n, not n².',
      ],
      followUps: [
        'What does this program print?',
        'How would you change it to add up the divisors of every number instead of counting them?',
        'The sieve of Eratosthenes has the same shape, but runs the inner loop only for primes. Why does that make it cheaper still?',
      ],
    },
  ],

  exercises: [
    {
      id: 'contest-habits-first-failing',
      title: 'Find the failing test',
      level: 'intermediate',
      kind: 'function',
      functionName: 'firstFailing',
      prompt: [
        '`fastProduct(numbers)` should return the largest product of two numbers from the list. It sorts and multiplies the two largest, which is wrong on some inputs. Do not change it.',
        'Write `slowProduct(numbers)`, a brute force that tries every pair, and `firstFailing(tests)`, which runs both on each list in `tests` and returns the position of the first list where they disagree, or -1 if they never do.',
      ],
      examples: [
        { input: 'firstFailing([[3, 5, 1], [-6, -7, 2]])', output: '1', note: 'fastProduct gives 2 × -6 = -12, but -6 × -7 = 42.' },
        { input: 'firstFailing([[4, 4], [-1, -1]])', output: '-1' },
      ],
      constraints: ['Every list has at least 2 numbers, each from -100 to 100.', 'tests may be empty.'],
      starter: {
        javascript: `// Given: fast, but wrong on some inputs. Do not change it.
function fastProduct(numbers) {
  const sorted = numbers.slice().sort((a, b) => a - b)
  return sorted[sorted.length - 1] * sorted[sorted.length - 2]
}

// Write this: try every pair and return the largest product.
function slowProduct(numbers) {
  return 0
}

// Write this: the position of the first list where they disagree, or -1.
function firstFailing(tests) {
  return -1
}
`,
      },
      tests: [
        { args: [[[3, 5, 1]]], returns: -1 },
        { args: [[[3, 5, 1], [-6, -7, 2]]], returns: 1 },
        { args: [[]], returns: -1 },
        { args: [[[4, 4], [-1, -1], [9, 2, 7]]], returns: -1 },
        { args: [[[-3, -2, -1, 0]]], returns: 0 },
        { args: [[[1, 2], [5, -10, -10, 3]]], returns: 1 },
      ],
      hints: [
        'slowProduct: a loop inside a loop over pairs i < j, keeping the largest product, starting from -Infinity.',
        'firstFailing: loop over the positions of tests and compare the two answers with `!==`.',
        'Two large negative numbers make a large positive product. That is the case fastProduct misses.',
      ],
      solutions: [
        {
          title: 'Brute force, compared test by test',
          code: {
            javascript: `function fastProduct(numbers) {
  const sorted = numbers.slice().sort((a, b) => a - b)
  return sorted[sorted.length - 1] * sorted[sorted.length - 2]
}

function slowProduct(numbers) {
  let best = -Infinity
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      best = Math.max(best, numbers[i] * numbers[j])
    }
  }
  return best
}

function firstFailing(tests) {
  for (let i = 0; i < tests.length; i++) {
    if (fastProduct(tests[i]) !== slowProduct(tests[i])) {
      return i
    }
  }
  return -1
}
`,
          },
          explanation:
            'The brute force is obviously right: it tries every pair. Comparing the two on each list in order and returning at the first difference is the stress test loop, with the inputs given instead of random. The failures are lists whose two smallest numbers are negative and multiply to more than the two largest.',
          complexity: { time: 'O(t × n²) for t lists of n numbers.', space: 'O(n) for the sorted copy.' },
        },
      ],
    },
    {
      id: 'contest-habits-mul-mod',
      title: 'Multiply without losing digits',
      level: 'intermediate',
      kind: 'function',
      functionName: 'mulMod',
      prompt: ['Write `mulMod(a, b, m)`, which returns (a × b) % m exactly, even when a × b is far past 2⁵³.'],
      examples: [
        { input: 'mulMod(123456789, 987654321, 1000000007)', output: '259106859' },
        { input: 'mulMod(5, 6, 7)', output: '2' },
      ],
      constraints: ['m is a whole number from 2 to 1,000,000,007.', 'a and b are whole numbers from 0 to m − 1.'],
      starter: {
        javascript: `function mulMod(a, b, m) {
  return (a * b) % m
}
`,
      },
      tests: [
        { args: [5, 6, 7], returns: 2 },
        { args: [0, 999, 1000000007], returns: 0 },
        { args: [123456789, 987654321, 1000000007], returns: 259106859 },
        { args: [1000000006, 1000000006, 1000000007], returns: 1 },
        { args: [999999999, 999999999, 1000000007], returns: 64 },
        { args: [1, 1, 2], returns: 1 },
      ],
      hints: [
        'The starter is right whenever a × b stays below 2⁵³. Which tests break that?',
        'BigInt(a) * BigInt(b) is exact; take % BigInt(m), then Number(...) to turn it back.',
        'Or multiply by doubling: like fast exponentiation, but adding instead of multiplying.',
      ],
      solutions: [
        {
          title: 'BigInt for the one product',
          code: {
            javascript: `function mulMod(a, b, m) {
  return Number((BigInt(a) * BigInt(b)) % BigInt(m))
}
`,
          },
          explanation: 'BigInt keeps all the digits of the product, and the remainder is below m, so it turns back into an ordinary number exactly.',
          complexity: { time: 'O(1) for numbers this size.', space: 'O(1).' },
        },
        {
          title: 'Multiply by doubling',
          code: {
            javascript: `function mulMod(a, b, m) {
  let result = 0
  let double = a % m
  while (b > 0) {
    if (b % 2 === 1) {
      result = (result + double) % m
    }
    double = (double + double) % m
    b = Math.floor(b / 2)
  }
  return result
}
`,
          },
          explanation:
            'a × b is a added b times. Reading b in binary, as fast exponentiation does, adds a, 2a, 4a and so on for each 1 digit, taking % m every time. Nothing ever passes 2 × m, so every number stays exact without BigInt.',
          complexity: { time: 'O(log b).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'mod-power',
    input: { base: 20, exponent: 30, mod: 1000 },
    intro: 'The lesson’s example: 20 to the power 30, mod 1000. Watch the remainder taken after every product, so nothing passes 1000 × 1000, and result drop to 0 for good once a square is 0.',
  },

  experiment: {
    visualizer: 'stress-test',
    intro: 'The stress test from the walkthrough. Choose the seed and the version of the fast solution, predict what the run will find, then run it.',
    tasks: [
      'With seed 7 and the buggy version, predict: will the failing input contain any number above 0? Run it and check.',
      'Switch to the fixed version with seed 7. Predict how many of the 30 tests pass.',
      'Try seed 39 with the buggy version. Predict whether the bug is found, and say what a passing stress test proves.',
      'Try seed 17 with the buggy version. Predict whether the failure comes before or after test 10, then check which test it is.',
    ],
  },

  quiz: [
    {
      id: 'contest-habits-quiz-slow',
      type: 'choice',
      question: 'In a stress test, why is the slow solution written as brute force?',
      options: [
        { text: 'Because it is so simple that it is obviously right, so it can judge the fast one.', correct: true, why: 'The whole test rests on trusting one side. Simple code is the easiest to trust.' },
        { text: 'Because brute force is faster on small inputs.', why: 'It may be, but speed is not the point; any slow solution works if it is surely right.' },
        { text: 'Because the contest will run the brute force too.', why: 'Only the fast solution is submitted. The brute force stays on your computer.' },
        { text: 'Because the fast solution needs it to work.', why: 'The fast solution never calls it. The two only meet in the comparison.' },
      ],
    },
    {
      id: 'contest-habits-quiz-exact',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `console.log(2 ** 53 + 1)
console.log(2 ** 53 + 1 === 2 ** 53)
`,
      },
      answer: ['9007199254740992', 'true'],
      why: '2⁵³ + 1 needs one more binary digit than a JavaScript number keeps, so it is rounded back to 2⁵³. Adding 1 changed nothing, which is why the comparison is true.',
    },
    {
      id: 'contest-habits-quiz-bigint',
      type: 'blank',
      question: 'Fill in the gap so that the product is exact and the program prints 259106859.',
      code: {
        javascript: `const product = ___ * 987654321n % 1000000007n
console.log(String(product))
`,
      },
      answers: ['123456789n', 'BigInt(123456789)'],
      prints: ['259106859'],
      why: 'BigInt can only be multiplied by BigInt, so the first number must be one too: written with an n, or made with BigInt(). With an ordinary number the line would be a TypeError.',
    },
    {
      id: 'contest-habits-quiz-days',
      type: 'bug',
      question: 'The problem numbers the days from 1, and asks for the price on day 2 and on day 4, which are 3 and 6. Which line is wrong?',
      code: {
        javascript: `const prices = [5, 3, 8, 6]
const days = [2, 4]
for (const day of days) {
  console.log(prices[day])
}
`,
      },
      line: 4,
      fixed: {
        javascript: `const prices = [5, 3, 8, 6]
const days = [2, 4]
for (const day of days) {
  console.log(prices[day - 1])
}
`,
      },
      fixedPrints: ['3', '6'],
      why: 'Day 1 is position 0, so day d is position d − 1. The buggy code prints 8, the price on day 3, and then undefined, since there is no position 4: an off-by-one error from reading the input too quickly.',
    },
    {
      id: 'contest-habits-quiz-after',
      type: 'order',
      question: 'A stress test has just printed a failing input. Put what you do next in order.',
      steps: [
        'Work out the right answer for that small input by hand.',
        'See which of the two solutions is wrong on it.',
        'Find the line that goes wrong and fix it.',
        'Run the stress test again, with several seeds.',
        'Submit once it keeps passing and the largest input runs in time.',
      ],
      why: 'You need the true answer to know which side is wrong, the fix comes from the wrong side, and only a fresh round of tests shows the fix worked.',
    },
    {
      id: 'contest-habits-quiz-passed',
      type: 'choice',
      question: 'A stress test runs 30 random tests and all of them pass. What do you know?',
      options: [
        { text: 'The two solutions agreed on those 30 inputs, and nothing more.', correct: true, why: 'That is exactly what was checked. A case that never came up, such as all negative numbers, can still fail.' },
        { text: 'The fast solution is correct.', why: 'Seed 39 passes all 30 tests with the buggy version. Passing is evidence, not proof.' },
        { text: 'The slow solution is wrong.', why: 'Agreement says nothing against the slow one; it only fails to find a difference.' },
        { text: 'The solution will be within the time limit.', why: 'A stress test uses tiny inputs and checks answers. Time needs the largest input.' },
      ],
    },
  ],

  takeaways: [
    'Stress testing runs a fast solution and an obviously right brute force on many small random inputs and stops at the first disagreement.',
    'Small inputs keep brute force quick and give a failing case you can check by hand; a seed makes it come back.',
    'A passing stress test proves nothing: use several seeds and make sure the awkward cases can come up.',
    'JavaScript numbers are exact only up to 2⁵³: take the remainder after every product, and use BigInt where one product can pass it.',
    'Read the formats word by word, watch for off-by-one errors, and try the edge cases before you submit.',
  ],

  related: [
    { lesson: 'number-theory-basics', why: 'Modular arithmetic and fast exponentiation, which keep the numbers in this lesson small.' },
    { lesson: 'reading-constraints', why: 'The other half of a contest check: whether the solution is fast enough.' },
    { lesson: 'hash-functions', why: 'Where the limit of exact whole numbers first came up.' },
    { lesson: 'hashing-patterns', why: 'Where brute force was first named.' },
  ],
}
