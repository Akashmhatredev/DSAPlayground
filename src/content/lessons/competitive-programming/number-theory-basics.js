// Lesson 2 of "Competitive programming fundamentals". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'number-theory-basics',
  module: 'competitive-programming',
  title: 'Number theory: divisors, primes and remainders',
  summary:
    'Four old ideas about whole numbers, each with a fast method: the greatest common divisor by Euclid’s rounds, primes by a sieve, arithmetic on remainders, and powers by squaring.',

  terms: [
    {
      term: 'greatest common divisor',
      meaning: 'The largest whole number that divides two numbers exactly, leaving no remainder. The greatest common divisor of 48 and 18 is 6.',
    },
    { term: 'GCD', meaning: 'Short for greatest common divisor.' },
    {
      term: 'Euclidean algorithm',
      meaning: 'A fast way to find the GCD: replace the pair (a, b) with (b, a % b) again and again until b is 0; then a is the answer.',
    },
    {
      term: 'prime number',
      meaning: 'A whole number bigger than 1 whose only divisors are 1 and itself, such as 2, 3, 5, 7 and 11.',
    },
    {
      term: 'sieve of Eratosthenes',
      meaning: 'A way to find every prime number up to n: write the numbers down, then for each prime in turn cross out its multiples. Whatever is never crossed out is prime.',
    },
    {
      term: 'modular arithmetic',
      meaning: 'Arithmetic in which only the remainder after dividing by a fixed number m is kept, so every result stays between 0 and m − 1.',
    },
    {
      term: 'fast exponentiation',
      meaning: 'Working out a power with about 2 × log₂ n multiplications instead of n, by squaring again and again and reading the exponent in binary.',
    },
  ],

  intro: [
    'Many contest problems are about whole numbers: fractions to simplify, gears that line up, patterns that repeat, answers too big to write down. A handful of old ideas about whole numbers turn up again and again, each with a fast method.',
    'This lesson teaches four: the largest number that divides two others, numbers with no divisors but 1 and themselves, arithmetic with remainders, and huge powers worked out quickly. All of them are built on the `%` sign, which gives the remainder after dividing.',
  ],

  why: [
    'The slow way to find the largest number dividing both 987 and 610 tries every candidate down from 610. The slow way to list the primes up to a million tests every number against all those below it. And 3 to the power 10¹⁸ has far more digits than any computer can store. Each has a trick that turns hopeless work into a few steps.',
    'Contests use these ideas because the constraints are set so that the slow ways run out of time. They also explain everyday code, such as why a hash function keeps only a remainder.',
  ],

  analogy: [
    'A chess clock shows minutes and seconds, but underneath it only has to count seconds. The seconds on the display are the total so far with every full 60 taken out: the remainder after dividing by 60. After 125 seconds it shows 2 minutes and 5 seconds, because 125 % 60 is 5. The display wraps round to 0 every minute, and a number that only matters up to a remainder wraps round in the same way.',
    'A strong player at a fast time control does not work out every position from scratch either. They know patterns, so what takes a beginner minutes takes them a glance. The methods in this lesson are such patterns for whole numbers: each replaces a long calculation with a short one, so your time on the clock goes to the rest of the problem.',
  ],

  beginner: [
    'A number divides another exactly when the remainder is 0: 6 divides 48 because 48 % 6 is 0. The **greatest common divisor** of two numbers, or **GCD**, is the largest number that divides both. The divisors of 48 are 1, 2, 3, 4, 6, 8, 12, 16, 24 and 48; those of 18 are 1, 2, 3, 6, 9 and 18. The largest in both lists is 6.',
    'Listing divisors is slow for big numbers. The **Euclidean algorithm**, written down by the Greek mathematician Euclid more than two thousand years ago, rests on one fact: any number that divides both a and b also divides a % b. So the pair (a, b) can be replaced by (b, a % b) without changing the answer, and the numbers shrink fast. When b reaches 0, a is the GCD.',
    {
      type: 'table',
      caption: 'The Euclidean algorithm on 48 and 18',
      head: ['a', 'b', 'a % b'],
      rows: [
        ['48', '18', '12, as 48 = 2 × 18 + 12'],
        ['18', '12', '6, as 18 = 1 × 12 + 6'],
        ['12', '6', '0: 6 divides 12 exactly'],
        ['6', '0', 'b is 0, so the GCD is 6'],
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `function gcd(a, b) {
  while (b !== 0) {
    const r = a % b
    a = b
    b = r
  }
  return a
}

console.log(gcd(48, 18))
console.log(gcd(35, 64))
`,
      },
      caption: 'Prints 6, then 1.',
    },
    'A **prime number** is a whole number bigger than 1 whose only divisors are 1 and itself: 2, 3, 5, 7, 11, 13 and so on. 1 is not prime, and 2 is the only even prime. Every whole number bigger than 1 is a product of primes, such as 60 = 2 × 2 × 3 × 5, so primes are the building blocks of all the others.',
    'To find every prime up to n, the **sieve of Eratosthenes**, named after a Greek scholar of about 2,200 years ago, crosses out instead of testing. Write down 2 to n. The first number not crossed out is prime: cross out its multiples. Move to the next number not crossed out, which is prime too, and cross out its multiples. Start each time at p × p, because the smaller multiples of p have a smaller prime factor and are crossed out already, and stop once p × p is past n.',
    {
      type: 'code',
      code: {
        javascript: `const n = 30
const isPrime = []
for (let i = 0; i <= n; i++) {
  isPrime.push(i >= 2)
}
for (let p = 2; p * p <= n; p++) {
  if (isPrime[p]) {
    for (let m = p * p; m <= n; m += p) {
      isPrime[m] = false
    }
  }
}
const primes = []
for (let i = 2; i <= n; i++) {
  if (isPrime[i]) {
    primes.push(i)
  }
}
console.log(primes.join(' '))
`,
      },
      caption: 'Prints 2 3 5 7 11 13 17 19 23 29.',
    },
    'Up to 30, 2 crosses out 4, 6, 8 and every even number after; 3 crosses out 9, 15, 21 and 27, the ones left; 5 crosses out 25. Then 6 × 6 = 36 is past 30, so the sieve stops, and the ten numbers left are prime.',
    'Contest answers are often enormous, such as the number of ways to climb a thousand stairs. So the problem asks for the answer "modulo 1,000,000,007": print only its remainder after dividing by 10⁹ + 7. Working only with remainders is **modular arithmetic**, and its key rule is that the remainder may be taken at any point, not only at the end:',
    {
      type: 'list',
      items: ['(a + b) % m = ((a % m) + (b % m)) % m', '(a × b) % m = ((a % m) × (b % m)) % m'],
    },
    'So you take % m after every addition and every multiplication, and no number ever grows much past m × m. 1,000,000,007 is a popular choice: it is big, so different answers rarely share a remainder, and it is prime, which lets problems that need division use it too.',
    'Powers grow fastest of all. Working out 3¹³ % 100 by multiplying by 3 thirteen times is fine, but for an exponent of 10¹⁸ it is hopeless. **Fast exponentiation** is the repeated squaring of the recursion lessons, written as a loop. 13 in binary is 1101, so 3¹³ = 3⁸ × 3⁴ × 3¹. Squaring gives 3¹, 3², 3⁴ and 3⁸ in turn, and each one whose binary digit is 1 is multiplied into the result, all taken % 100. For an exponent of 10¹⁸ that is about 60 rounds.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the clock',
      text: 'The chess clock keeps its seconds wrapped below 60, however long the game. Taking % m after every step does the same for an answer, and each fast method here is a pattern that saves minutes on the clock.',
    },
  ],

  technical: [
    'The Euclidean algorithm. gcd(a, 0) is a, and gcd(0, 0) comes out as 0. If a is smaller than b, the first round just swaps them, because a % b is a. JavaScript’s `%` keeps the sign of the number on its left, so take `Math.abs` of negative numbers first. The least common multiple, the smallest number both divide, is a ÷ gcd(a, b) × b, dividing first to keep it small.',
    'Why it is fast: when a is at least b, a % b is less than half of a. If b is at most half of a, the remainder is less than b; if b is more than half, the remainder is a − b, less than half. So every two rounds the larger number at least halves: at most about 2 × log₂ of the smaller number rounds. The slowest pairs are neighbouring Fibonacci numbers, where every quotient is 1: 987 and 610 take 14 rounds.',
    'Primes. To test one number n, try divisors from 2 while d × d ≤ n: if n = a × b, one of a and b is at most √n. That is O(√n). The sieve finds all the primes up to n with about n × log log n crossings out, barely more than one look at each number, but keeps one true or false for every number up to n: fine for millions, impossible for 10¹².',
    'Modular arithmetic. The rule holds because a = q × m + (a % m) for a whole number q, and every multiple of m disappears in the remainder. Subtraction can give a negative result in JavaScript: write `((a - b) % m + m) % m` to land in 0 to m − 1. Division does not follow the rule: (12 ÷ 4) % 5 is 3, but 12 % 5 ÷ 4 % 5 is 0.5. Dividing needs a different tool, beyond this lesson.',
    'Fast exponentiation. Take `base % mod` first, so the first square is already small. Each round halves the exponent: about log₂ n rounds, at most two multiplications in each. Every product must stay exact, and in JavaScript square × square is exact only below 2⁵³, so mod must be below about 94 million. With 1,000,000,007 the products are too big; the next lesson deals with that.',
  ],

  figures: [
    {
      figure: 'euclid-squares',
      caption:
        'The Euclidean algorithm as a rectangle 48 by 18 cut into squares: two of 18, one of 12, two of 6. The last square, 6 by 6, tiles everything before it, so 6 is the GCD.',
    },
  ],

  walkthrough: {
    intro: 'Fast exponentiation, square and multiply, working out 3¹³ % 100 and 2¹⁰ % 1000. Watch exponent lose one binary digit each round, from the right.',
    code: {
      javascript: `function modPower(base, exponent, mod) {
  let result = 1
  let square = base % mod
  while (exponent > 0) {
    if (exponent % 2 === 1) {
      result = (result * square) % mod
    }
    square = (square * square) % mod
    exponent = Math.floor(exponent / 2)
  }
  return result
}

console.log(modPower(3, 13, 100))
console.log(modPower(2, 10, 1000))
`,
    },
    steps: [
      { lines: [14], text: 'Ask for 3 to the power 13, mod 100. 13 in binary is 1101.' },
      { lines: [1, 3], text: 'result starts at 1, the power with nothing multiplied in yet. square starts at 3 % 100 = 3, which is 3¹.' },
      { lines: [4, 6], text: 'exponent is 13, which is odd: its rightmost binary digit is 1, so 3¹ is part of the answer. result = 1 × 3 = 3.' },
      { lines: [8, 9], text: 'Square: 3 × 3 = 9, which is 3². Halve exponent, rounding down, to 6: the digit just used is gone.' },
      { lines: [4, 9], text: 'exponent 6 is even, so 3² is not part of the answer and result stays 3. square becomes 81, which is 3⁴, and exponent 3.' },
      { lines: [4, 9], text: 'exponent 3 is odd: result = 3 × 81 = 243, and 243 % 100 = 43. square = 81 × 81 = 6561, % 100 = 61, which is 3⁸ % 100. exponent 1.' },
      { lines: [4, 9], text: 'exponent 1 is odd: result = 43 × 61 = 2623, % 100 = 23. square becomes 21, which is never used, and exponent 0.' },
      { lines: [10, 11], text: 'exponent is 0, so the loop stops after four rounds. Return 23; and indeed 3¹³ is 1,594,323.' },
      { lines: [14], text: 'Print the 23 that modPower handed back.' },
      { lines: [15], text: '2 to the power 10, mod 1000: 10 is 1010 in binary, so result = 2² × 2⁸ = 4 × 256 = 1024, and % 1000 that is 24. Print 24.' },
    ],
    output: ['23', '24'],
  },

  complexity: {
    time: {
      summary: 'The Euclidean algorithm takes O(log n) rounds, n being the smaller number; the badges are for it. The sieve takes O(n log log n), and fast exponentiation O(log n) multiplications for exponent n.',
      best: 'The smaller number divides the larger exactly, such as 1,000 and 500: one round.',
      average: 'The numbers at least halve every two rounds: at most about 2 × log₂ n rounds, usually fewer.',
      worst: 'Neighbouring Fibonacci numbers, such as 987 and 610, where every quotient is 1: still only about 2 × log₂ n rounds.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'When a ≥ b, a % b is less than half of a, so every two rounds the larger number at least halves.',
        'That can only happen about log₂ n times before b reaches 0, and each round is a fixed amount of work.',
      ],
    },
    space: {
      summary: 'Three numbers, a, b and r, however big the numbers are.',
      growth: 'constant',
      why: ['The loop overwrites a and b each round and keeps nothing else. The sieve is different: it needs one true or false for every number up to n.'],
    },
  },

  prosCons: {
    pros: [
      'The Euclidean algorithm finds the GCD of numbers in the billions in a few dozen rounds.',
      'The sieve finds every prime up to n with barely more than one look at each number.',
      'Taking % m after every step keeps numbers small without changing the final remainder.',
      'Fast exponentiation turns n multiplications into about 2 × log₂ n.',
    ],
    cons: [
      'The sieve needs memory for every number up to n, so it cannot reach much past 10⁷.',
      'JavaScript numbers are exact only below 2⁵³, so mod × mod must stay under that.',
      'JavaScript’s `%` gives negative remainders for negative numbers, and division has no simple remainder rule.',
    ],
  },

  mistakes: [
    {
      title: 'Expecting a remainder from 0 to m − 1 for a negative number',
      text: 'In JavaScript, `-7 % 3` is -1, not 2: the remainder keeps the sign of the number on the left. When the answer must be between 0 and m − 1, add m and take the remainder again.',
      wrong: {
        javascript: `const remainder = -7 % 3
console.log(remainder)
`,
      },
      right: {
        javascript: `const remainder = ((-7 % 3) + 3) % 3
console.log(remainder)
`,
      },
    },
    {
      title: 'Calling 1 a prime',
      text: 'A prime number must be bigger than 1. A test that only looks for divisors from 2 finds none for 1 and wrongly says yes, so check for numbers below 2 first.',
      wrong: {
        javascript: `function isPrime(n) {
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      return false
    }
  }
  return true
}

console.log(isPrime(1))
`,
      },
      right: {
        javascript: `function isPrime(n) {
  if (n < 2) {
    return false
  }
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      return false
    }
  }
  return true
}

console.log(isPrime(1))
`,
      },
    },
    {
      title: 'Taking the remainder only at the end',
      text: 'Multiplying everything first and taking % m once at the end lets the number pass 2⁵³, where JavaScript stops being exact. 25 × 24 × … × 1 ends in six zeros, so its remainder mod 1000 is 0, but the first version prints 168. Take % m after every multiplication.',
      wrong: {
        javascript: `let product = 1
for (let i = 1; i <= 25; i++) {
  product = product * i
}
console.log(product % 1000)
`,
      },
      right: {
        javascript: `let product = 1
for (let i = 1; i <= 25; i++) {
  product = (product * i) % 1000
}
console.log(product)
`,
      },
    },
  ],

  applications: [
    {
      title: 'Fractions and ratios',
      text: 'Simplifying a fraction divides the top and the bottom by their GCD. A screen of 1920 by 1080 pixels has a GCD of 120, so its shape is 16 by 9.',
    },
    {
      title: 'Cryptography',
      text: 'RSA, a method for encrypting messages, uses very large primes, modular arithmetic and fast exponentiation on numbers hundreds of digits long.',
    },
    {
      title: 'Hashing',
      text: 'A hash function keeps only a remainder, as the hashing lessons showed, and a rolling hash takes its remainder mod a large prime after every step, exactly the modular arithmetic of this lesson.',
    },
  ],

  interview: [
    {
      id: 'number-theory-basics-euclid',
      level: 'intermediate',
      type: 'concept',
      question: 'Why does the Euclidean algorithm give the right answer, and why is it fast?',
      expects:
        'Any number dividing a and b divides a % b = a − q × b, and any number dividing b and a % b divides a, so (a, b) and (b, a % b) have the same GCD, and gcd(a, 0) is a. It is fast because a % b < a ÷ 2 when a ≥ b, so the numbers halve every two rounds: O(log n).',
      approach: 'Split it in two: why the answer never changes from round to round, and why the numbers shrink quickly.',
      steps: [
        'a % b is a − q × b for some whole number q.',
        'So the common divisors of (a, b) and of (b, a % b) are the same, and so is the greatest of them.',
        'When b is 0, the GCD is a, since every number divides 0.',
        'When a ≥ b, a % b < a ÷ 2, so every two rounds the larger number halves.',
      ],
      why: 'The answer is the same at every round and the pair halves every two rounds, so the loop is right and ends after O(log n) rounds.',
      alternatives: ['Trying every number down from the smaller one is also right, but takes O(n) tries.'],
      hints: ['If d divides a and b, does it divide a − b?', 'Compare a % b with a ÷ 2 when b is small and when b is large.'],
      followUps: ['Which pairs take the most rounds?', 'How do you get the least common multiple from the GCD?'],
    },
    {
      id: 'number-theory-basics-divisors',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a function that returns how many divisors a whole number n has, for n up to 10¹². For 36 the answer is 9. Call it `countDivisors(n)`.',
      expects:
        'Divisors come in pairs d and n ÷ d, one of them at most √n, so loop d while d × d ≤ n, counting 2 for each divisor and 1 when d × d = n: O(√n), about 10⁶ steps for 10¹².',
      approach: 'Trying every d up to n is 10¹² steps. Use the pairs of divisors to stop at √n.',
      steps: [
        'Loop d from 1 while d × d ≤ n.',
        'When n % d is 0, both d and n ÷ d divide n: count 2.',
        'If d × d is exactly n, the two are the same number: count 1.',
      ],
      code: {
        javascript: `function countDivisors(n) {
  let count = 0
  for (let d = 1; d * d <= n; d++) {
    if (n % d === 0) {
      if (d * d === n) {
        count = count + 1
      } else {
        count = count + 2
      }
    }
  }
  return count
}

console.log(countDivisors(36))
console.log(countDivisors(97))
`,
      },
      complexity: { time: 'O(√n).', space: 'O(1).' },
      why: 'Every divisor bigger than √n is n ÷ d for some d below √n, so the loop meets each divisor through its partner.',
      alternatives: ['Split n into primes, n = pᵃ × qᵇ × …; the number of divisors is (a + 1) × (b + 1) × ….'],
      hints: ['If d divides n, what else does?', 'Which of d and n ÷ d is the smaller?'],
      run: {
        kind: 'function',
        functionName: 'countDivisors',
        starter: {
          javascript: `function countDivisors(n) {
  // Return how many whole numbers from 1 to n divide n exactly
  return 0
}
`,
        },
        tests: [
          { args: [36], returns: 9 },
          { args: [97], returns: 2 },
          { args: [1], returns: 1 },
          { args: [12], returns: 6 },
          { args: [49], returns: 3 },
          { args: [1000000000000], returns: 169 },
        ],
      },
      followUps: ['How would you list the divisors in order?', 'How many divisors does a prime number have?'],
    },
    {
      id: 'number-theory-basics-swap',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print? The smaller number comes first.',
      snippet: {
        javascript: `function gcd(a, b) {
  while (b !== 0) {
    console.log(a + ' ' + b)
    const r = a % b
    a = b
    b = r
  }
  return a
}

console.log(gcd(18, 48))
`,
      },
      expects: 'It prints 18 48, 48 18, 18 12, 12 6, then 6. The first round finds 18 % 48 = 18, which just swaps the two; after that it runs as for (48, 18).',
      approach: 'Work out each remainder by hand and write the pair at the start of each round.',
      steps: [
        '(18, 48): 18 % 48 is 18, because 48 does not fit into 18 at all. The pair becomes (48, 18).',
        '(48, 18) → (18, 12) → (12, 6) → (6, 0), and 6 is printed.',
      ],
      why: 'A smaller number divided by a bigger one leaves itself as the remainder, so the first round swaps them.',
      alternatives: [],
      hints: ['What is 18 % 48?', 'After the first round the pair is (48, 18). Keep going, printing the pair each round, until b is 0.'],
      followUps: ['Would it be worth swapping them before the loop?'],
    },
  ],

  exercises: [
    {
      id: 'number-theory-basics-simplify',
      title: 'Simplify a fraction',
      level: 'beginner',
      kind: 'function',
      functionName: 'simplify',
      prompt: [
        'Write `simplify(top, bottom)`, which returns the fraction top ÷ bottom in its lowest terms, as `[newTop, newBottom]`: divide both by their GCD. 0 over anything is `[0, 1]`.',
      ],
      examples: [
        { input: 'simplify(6, 8)', output: '[3, 4]' },
        { input: 'simplify(12, 4)', output: '[3, 1]' },
      ],
      constraints: ['top is a whole number from 0 to 1,000,000.', 'bottom is a whole number from 1 to 1,000,000.'],
      starter: {
        javascript: `function simplify(top, bottom) {
  return [top, bottom]
}
`,
      },
      tests: [
        { args: [6, 8], returns: [3, 4] },
        { args: [48, 18], returns: [8, 3] },
        { args: [5, 7], returns: [5, 7] },
        { args: [12, 4], returns: [3, 1] },
        { args: [0, 5], returns: [0, 1] },
        { args: [9, 9], returns: [1, 1] },
      ],
      hints: [
        'The number to divide both by is the largest that divides both.',
        'Write gcd(a, b) with the Euclidean algorithm, then divide; gcd(0, 5) is 5.',
      ],
      solutions: [
        {
          title: 'Try every divisor, from the bottom down',
          code: {
            javascript: `function simplify(top, bottom) {
  for (let d = bottom; d >= 1; d--) {
    if (top % d === 0 && bottom % d === 0) {
      return [top / d, bottom / d]
    }
  }
  return [top, bottom]
}
`,
          },
          explanation: 'Every common divisor divides bottom, so it is at most bottom. Counting down from there, the first number that divides both is the largest. It works, but can take up to a million tries.',
          complexity: { time: 'O(bottom).', space: 'O(1).' },
        },
        {
          title: 'The Euclidean algorithm',
          code: {
            javascript: `function gcd(a, b) {
  while (b !== 0) {
    const r = a % b
    a = b
    b = r
  }
  return a
}

function simplify(top, bottom) {
  const g = gcd(top, bottom)
  return [top / g, bottom / g]
}
`,
          },
          explanation: 'The GCD is the largest number that divides both, so dividing by it leaves nothing more to cancel. gcd(0, 5) is 5, which turns 0 over 5 into 0 over 1.',
          complexity: { time: 'O(log n) rounds.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'number-theory-basics-count-primes',
      title: 'Count the primes',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countPrimes',
      prompt: ['Write `countPrimes(n)`, which returns how many prime numbers are at most n.'],
      examples: [
        { input: 'countPrimes(10)', output: '4', note: '2, 3, 5 and 7.' },
        { input: 'countPrimes(1)', output: '0' },
      ],
      constraints: ['n is a whole number from 0 to 100,000.'],
      starter: {
        javascript: `function countPrimes(n) {
  return 0
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 0 },
        { args: [2], returns: 1 },
        { args: [10], returns: 4 },
        { args: [30], returns: 10 },
        { args: [100000], returns: 9592 },
      ],
      hints: [
        '0 and 1 are not prime; 2 is.',
        'To test one number k, try divisors d while d × d ≤ k.',
        'Or run the sieve once up to n and count what is left.',
      ],
      solutions: [
        {
          title: 'Test each number',
          code: {
            javascript: `function isPrime(k) {
  if (k < 2) {
    return false
  }
  for (let d = 2; d * d <= k; d++) {
    if (k % d === 0) {
      return false
    }
  }
  return true
}

function countPrimes(n) {
  let count = 0
  for (let k = 2; k <= n; k++) {
    if (isPrime(k)) {
      count = count + 1
    }
  }
  return count
}
`,
          },
          explanation: 'Each number is tested by trying divisors up to its square root. Fine for 100,000, but the work grows as n × √n.',
          complexity: { time: 'O(n√n).', space: 'O(1).' },
        },
        {
          title: 'The sieve of Eratosthenes',
          code: {
            javascript: `function countPrimes(n) {
  const isPrime = []
  for (let i = 0; i <= n; i++) {
    isPrime.push(i >= 2)
  }
  for (let p = 2; p * p <= n; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m <= n; m += p) {
        isPrime[m] = false
      }
    }
  }
  let count = 0
  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) {
      count = count + 1
    }
  }
  return count
}
`,
          },
          explanation: 'Each prime crosses out its multiples from its square on; whatever is left is prime. For n = 0 or 1 the loops do nothing and the count is 0.',
          complexity: { time: 'O(n log log n).', space: 'O(n) true or false values.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'gcd',
    input: { a: 48, b: 18 },
    intro: 'The Euclidean algorithm on 48 and 18, the lesson’s example. Watch each remainder join the row, (a, b) slide one place along, and the count of divisions beside the slow way at the end.',
  },

  experiment: {
    visualizer: 'sieve',
    intro: 'The sieve of Eratosthenes on the numbers up to n, which you choose. Before each run, predict which primes will cross anything out and where the sieve will stop.',
    tasks: [
      'Run it up to 10. Predict which primes cross anything out, and at which p the sieve stops. Then check.',
      'Use 25. Predict which single number 5 crosses out, and why it does not start at 10.',
      'Up to 30, 12 is crossed out by both 2 and 3. Predict another number crossed out twice, then check the count at the end.',
      'Try 2, the smallest. Predict how many crossings out there will be and what is printed.',
    ],
  },

  quiz: [
    {
      id: 'number-theory-basics-quiz-rounds',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let a = 30
let b = 21
while (b !== 0) {
  console.log(a + ' ' + b)
  const r = a % b
  a = b
  b = r
}
console.log(a)
`,
      },
      answer: ['30 21', '21 9', '9 3', '3'],
      why: '30 % 21 is 9, so (30, 21) becomes (21, 9). 21 % 9 is 3, giving (9, 3). 9 % 3 is 0, giving (3, 0), and the loop stops before printing that pair: the GCD is 3.',
    },
    {
      id: 'number-theory-basics-quiz-prime',
      type: 'choice',
      question: 'Which of these is a prime number?',
      options: [
        { text: '23', correct: true, why: 'No number from 2 to 4 divides 23, and 5 × 5 is already past it, so its only divisors are 1 and 23.' },
        { text: '1', why: 'A prime must be bigger than 1. 1 has only one divisor, itself.' },
        { text: '51', why: 'It looks prime, but 51 = 3 × 17.' },
        { text: '91', why: 'Another that looks prime: 91 = 7 × 13.' },
      ],
    },
    {
      id: 'number-theory-basics-quiz-start',
      type: 'blank',
      question: 'Fill in where the crossing out starts, so that the sieve prints the primes up to 30.',
      code: {
        javascript: `const n = 30
const isPrime = []
for (let i = 0; i <= n; i++) {
  isPrime.push(i >= 2)
}
for (let p = 2; p * p <= n; p++) {
  if (isPrime[p]) {
    for (let m = ___; m <= n; m += p) {
      isPrime[m] = false
    }
  }
}
const primes = []
for (let i = 2; i <= n; i++) {
  if (isPrime[i]) {
    primes.push(i)
  }
}
console.log(primes.join(' '))
`,
      },
      answers: ['p * p', 'p*p', '2 * p', '2*p', 'p + p', 'p+p'],
      prints: ['2 3 5 7 11 13 17 19 23 29'],
      why: 'Starting at p × p is enough: every smaller multiple of p has a smaller prime factor and is crossed out already. Starting at 2 × p also works, crossing some numbers out twice. Starting at p would cross out p itself.',
    },
    {
      id: 'number-theory-basics-quiz-order',
      type: 'bug',
      question: 'This should print 6, the GCD of 48 and 18. It prints 18. Which line is wrong?',
      code: {
        javascript: `function gcd(a, b) {
  while (b !== 0) {
    const r = a % b
    a = b
    b = a % b
  }
  return a
}

console.log(gcd(48, 18))
`,
      },
      line: 5,
      fixed: {
        javascript: `function gcd(a, b) {
  while (b !== 0) {
    const r = a % b
    a = b
    b = r
  }
  return a
}

console.log(gcd(48, 18))
`,
      },
      fixedPrints: ['6'],
      why: 'By line 5, a has already become b, so a % b is b % b, always 0. The loop stops after one round with a = 18. The remainder must come from the old pair, as r does on line 3.',
    },
    {
      id: 'number-theory-basics-quiz-power',
      type: 'order',
      question: 'Fast exponentiation works out 3⁵ % 7. 5 in binary is 101. Put its steps in order.',
      steps: [
        'result starts at 1 and square at 3 % 7 = 3.',
        'The exponent 5 is odd, so result becomes 3.',
        'square becomes 3 × 3 = 9, which is 2 mod 7, and the exponent halves to 2.',
        'The exponent 2 is even, so result stays 3; square becomes 2 × 2 = 4 and the exponent 1.',
        'The exponent 1 is odd, so result becomes 3 × 4 = 12, which is 5 mod 7.',
      ],
      why: 'Each round looks at the exponent’s rightmost binary digit, multiplies square in if it is 1, then squares and halves. 3⁵ is 243, and 243 % 7 is indeed 5.',
    },
    {
      id: 'number-theory-basics-quiz-digit',
      type: 'choice',
      question: 'Without multiplying it out, what is (123 × 456) % 10?',
      options: [
        { text: '8', correct: true, why: 'Take the remainders first: 3 × 6 = 18, and 18 % 10 is 8. 123 × 456 = 56,088 agrees.' },
        { text: '18', why: '18 is 3 × 6, but a remainder mod 10 must be below 10: take % 10 once more.' },
        { text: '9', why: 'That adds the last digits, 3 + 6. The rule for a product multiplies them.' },
        { text: '0', why: 'Neither number is a multiple of 10, and neither of their last digits gives a product ending in 0.' },
      ],
    },
  ],

  takeaways: [
    'The GCD of a and b equals the GCD of b and a % b; repeating that until b is 0 is the Euclidean algorithm, O(log n) rounds.',
    'A prime number has no divisors but 1 and itself; the sieve of Eratosthenes finds all of them up to n by crossing out multiples from p × p.',
    'In modular arithmetic you may take % m after every addition and multiplication, which keeps numbers small without changing the answer.',
    'Fast exponentiation squares and reads the exponent in binary: about 2 × log₂ n multiplications instead of n.',
    'In JavaScript, mind negative remainders, and keep every product below 2⁵³.',
  ],

  related: [
    { lesson: 'recursion-vs-loops', why: 'Repeated squaring, the recursive form of fast exponentiation.' },
    { lesson: 'binary-numbers', why: 'The binary digits that fast exponentiation reads from the right.' },
    { lesson: 'hash-functions', why: 'Remainders inside a hash function, taken at every step to keep numbers exact.' },
    { lesson: 'contest-habits', why: 'Next: what to do when mod × mod is too big for JavaScript’s numbers, and how to test your code.' },
  ],
}
