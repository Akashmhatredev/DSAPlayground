// The curriculum: every topic DSA Playground teaches, in teaching order.
//
// This file is pure data. It imports nothing and knows nothing about the
// interface, so the landing page, the curriculum map, the dashboard and the
// lesson pages can all read the same list.
//
// A module becomes "built" when its `lessons` array holds lessons. Until then
// the interface shows it as planned and never links to it.

/** The three levels, in the order a learner meets them. */
export const levels = Object.freeze([
  {
    id: 'beginner',
    title: 'Beginner',
    summary: 'Start here. You need no programming experience at all.',
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    summary: 'The techniques and structures that turn slow solutions into fast ones.',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    summary: 'The harder ideas that show up in tough interviews and in programming contests.',
  },
])

/**
 * The topics the project set out to cover. Every one must be taught by at
 * least one module; a test checks that nothing has been dropped.
 */
export const requiredTopics = Object.freeze([
  { id: 'programming-foundations', title: 'Programming foundations' },
  { id: 'time-and-space-complexity', title: 'Time and space complexity' },
  { id: 'big-o-omega-theta', title: 'Big O, Big Omega and Big Theta' },
  { id: 'arrays-and-strings', title: 'Arrays and strings' },
  { id: 'searching-and-sorting', title: 'Searching and sorting' },
  { id: 'recursion', title: 'Recursion' },
  { id: 'backtracking', title: 'Backtracking' },
  { id: 'linked-lists', title: 'Linked lists' },
  { id: 'stacks-and-queues', title: 'Stacks and queues' },
  { id: 'hash-maps-and-hash-sets', title: 'Hash maps and hash sets' },
  { id: 'two-pointers', title: 'Two pointers' },
  { id: 'sliding-window', title: 'Sliding window' },
  { id: 'prefix-sums', title: 'Prefix sums' },
  { id: 'binary-search-patterns', title: 'Binary search patterns' },
  { id: 'trees-and-binary-trees', title: 'Trees and binary trees' },
  { id: 'binary-search-trees', title: 'Binary search trees' },
  { id: 'heaps-and-priority-queues', title: 'Heaps and priority queues' },
  { id: 'tries', title: 'Tries' },
  { id: 'graphs-and-graph-traversal', title: 'Graphs and graph traversal' },
  { id: 'bfs-and-dfs', title: 'BFS and DFS' },
  { id: 'topological-sorting', title: 'Topological sorting' },
  { id: 'shortest-path-algorithms', title: 'Shortest path algorithms' },
  { id: 'minimum-spanning-trees', title: 'Minimum spanning trees' },
  { id: 'greedy-algorithms', title: 'Greedy algorithms' },
  { id: 'dynamic-programming', title: 'Dynamic programming' },
  { id: 'bit-manipulation', title: 'Bit manipulation' },
  { id: 'disjoint-set-union', title: 'Disjoint Set Union' },
  { id: 'monotonic-stacks-and-queues', title: 'Monotonic stacks and queues' },
  { id: 'advanced-string-algorithms', title: 'Advanced string algorithms' },
  { id: 'advanced-algorithm-patterns', title: 'Advanced algorithm patterns' },
  { id: 'interview-problem-solving-strategies', title: 'Interview problem-solving strategies' },
  { id: 'competitive-programming-fundamentals', title: 'Competitive programming fundamentals' },
])

// Each module:
//   id       used in addresses and saved progress, so it must never change
//   title    the proper name of the topic
//   level    beginner, intermediate or advanced
//   summary  one sentence a complete beginner can read
//   analogy  the everyday picture the module's lessons start from
//   topics   which of the required topics this module teaches
//   lessons  the module's lessons in teaching order, each { id, title };
//            empty until the module is built. A lesson's id is used in
//            addresses and in saved progress, so it must be unique across the
//            whole curriculum and must never change.
const definitions = [
  // ------------------------------------------------------------ beginner ---
  {
    id: 'foundations',
    title: 'Programming foundations',
    level: 'beginner',
    summary: 'What code is, and the handful of ideas every program is built from.',
    analogy: 'A recipe: ingredients, steps in order, and some steps done again and again.',
    topics: ['programming-foundations'],
    lessons: [
      { id: 'what-is-an-algorithm', title: 'What is an algorithm?' },
      { id: 'variables-and-values', title: 'Variables and values' },
      { id: 'conditions', title: 'Conditions: making decisions' },
      { id: 'loops', title: 'Loops: repeating work' },
      { id: 'functions', title: 'Functions: reusable machines' },
      { id: 'tracing-code', title: 'Tracing code by hand' },
    ],
  },
  {
    id: 'complexity',
    title: 'Time and space complexity',
    level: 'beginner',
    summary: 'How to measure the work a method takes, and the memory it needs, without a stopwatch.',
    analogy: 'Finding a name in a phone book page by page, or by opening it in the middle.',
    topics: ['time-and-space-complexity', 'big-o-omega-theta'],
    lessons: [
      { id: 'counting-steps', title: 'Counting steps, not seconds' },
      { id: 'big-o-notation', title: 'Big O: saying how work grows' },
      { id: 'common-growth-rates', title: 'The common growth rates' },
      { id: 'best-average-worst', title: 'Best, average and worst case' },
      { id: 'space-complexity', title: 'Space: the memory a method needs' },
      { id: 'analyzing-code', title: 'Reading the Big O from code' },
    ],
  },
  {
    id: 'arrays',
    title: 'Arrays',
    level: 'beginner',
    summary: 'A list of values kept in order, each with a numbered position.',
    analogy: 'A row of numbered lockers, each holding one thing.',
    topics: ['arrays-and-strings'],
    lessons: [
      { id: 'arrays-intro', title: 'Arrays: a row of numbered lockers' },
      { id: 'array-access-and-update', title: 'Reading and changing an element' },
      { id: 'array-insert-and-delete', title: 'Inserting and deleting' },
      { id: 'array-traversal', title: 'Visiting every element' },
      { id: 'dynamic-arrays', title: 'Dynamic arrays: how push keeps working' },
      { id: 'two-dimensional-arrays', title: 'Grids: arrays of arrays' },
    ],
  },
  {
    id: 'strings',
    title: 'Strings',
    level: 'beginner',
    summary: 'Text, stored as a row of single characters.',
    analogy: 'Letter magnets lined up on a fridge door.',
    topics: ['arrays-and-strings'],
    lessons: [
      { id: 'strings-intro', title: 'Strings: a row of characters' },
      { id: 'string-operations', title: 'Turning round, checking and counting' },
      { id: 'building-strings', title: 'Building strings: the hidden cost of joining' },
    ],
  },
  {
    id: 'searching',
    title: 'Searching',
    level: 'beginner',
    summary: 'Finding one item among many, slowly or cleverly.',
    analogy: 'Looking up a word in a dictionary.',
    topics: ['searching-and-sorting'],
    lessons: [
      { id: 'linear-search', title: 'Linear search: checking every locker' },
      { id: 'binary-search', title: 'Binary search: halving the search' },
    ],
  },
  {
    id: 'sorting',
    title: 'Sorting',
    level: 'beginner',
    summary: 'Putting items in order, and why some ways are far quicker than others.',
    analogy: 'Arranging a hand of playing cards.',
    topics: ['searching-and-sorting'],
    lessons: [
      { id: 'bubble-sort', title: 'Bubble sort: neighbours swapping' },
      { id: 'selection-sort', title: 'Selection sort: picking the smallest' },
      { id: 'insertion-sort', title: 'Insertion sort: a hand of cards' },
      { id: 'merge-sort', title: 'Merge sort: split, sort, merge' },
      { id: 'quick-sort', title: 'Quick sort: pivot and partition' },
      { id: 'counting-sort', title: 'Counting sort: sorting without comparing' },
      { id: 'choosing-a-sort', title: 'Choosing a sort' },
    ],
  },
  {
    id: 'recursion',
    title: 'Recursion',
    level: 'beginner',
    summary: 'Solving a problem by solving a smaller copy of the same problem.',
    analogy: 'Nesting dolls: open one and there is a smaller one inside.',
    topics: ['recursion'],
    lessons: [
      { id: 'recursion-intro', title: 'Recursion: a function that calls itself' },
      { id: 'base-case-and-recursive-case', title: 'The base case and the recursive case' },
      { id: 'the-call-stack', title: 'The call stack: calls waiting for calls' },
      { id: 'recursion-trees', title: 'Recursion trees: when one call makes two' },
      { id: 'recursion-vs-loops', title: 'Recursion or a loop?' },
    ],
  },
  {
    id: 'linked-lists',
    title: 'Linked lists',
    level: 'beginner',
    summary: 'A chain of items where each one knows only where the next one is.',
    analogy: 'A treasure hunt: every clue tells you where to find the next clue.',
    topics: ['linked-lists'],
    lessons: [
      { id: 'linked-lists-intro', title: 'Linked lists: a treasure hunt of nodes' },
      { id: 'singly-linked-list-operations', title: 'Inserting and deleting in a linked list' },
      { id: 'doubly-linked-lists', title: 'Doubly linked lists: pointers both ways' },
      { id: 'reversing-a-linked-list', title: 'Reversing a linked list' },
      { id: 'fast-and-slow-pointers', title: 'Fast and slow pointers: middles and loops' },
    ],
  },
  {
    id: 'stacks-and-queues',
    title: 'Stacks and queues',
    level: 'beginner',
    summary: 'Two ways of waiting your turn: last in goes first, or first in goes first.',
    analogy: 'A pile of plates, and a line at a shop counter.',
    topics: ['stacks-and-queues'],
    lessons: [
      { id: 'stacks', title: 'Stacks: push, pop and peek' },
      { id: 'stack-applications', title: 'What stacks are for: brackets and undo' },
      { id: 'queues', title: 'Queues: first in, first out' },
      { id: 'circular-queues-and-deques', title: 'Circular queues and deques' },
    ],
  },
  {
    id: 'hashing',
    title: 'Hash maps and hash sets',
    level: 'beginner',
    summary: 'Storing things so that any one of them can be found in a single step.',
    analogy: 'A coat check: the number on your ticket says exactly which hook to look at.',
    topics: ['hash-maps-and-hash-sets'],
    lessons: [
      { id: 'hashing-intro', title: 'Hash tables: a coat check for data' },
      { id: 'hash-functions', title: 'Hash functions: turning a key into a number' },
      { id: 'collisions-chaining', title: 'Collisions and chaining' },
      { id: 'collisions-open-addressing', title: 'Open addressing: try the next place' },
      { id: 'load-factor-and-resizing', title: 'Load factor and resizing' },
      { id: 'maps-and-sets-in-javascript', title: 'Map and Set in JavaScript' },
      { id: 'hashing-patterns', title: 'Hashing patterns: counting, pairs and groups' },
    ],
  },

  // -------------------------------------------------------- intermediate ---
  {
    id: 'two-pointers',
    title: 'Two pointers',
    level: 'intermediate',
    summary: 'Walking through a list with two markers at once instead of one.',
    analogy: 'Two people checking a bookshelf from opposite ends until they meet.',
    topics: ['two-pointers'],
    lessons: [
      { id: 'two-pointers-opposite-ends', title: 'Two pointers from opposite ends' },
      { id: 'two-pointers-same-direction', title: 'Two pointers in the same direction' },
    ],
  },
  {
    id: 'sliding-window',
    title: 'Sliding window',
    level: 'intermediate',
    summary: 'Studying a long list one stretch at a time, without starting over for each stretch.',
    analogy: 'Watching a long train go by through a window.',
    topics: ['sliding-window'],
    lessons: [
      { id: 'sliding-window-fixed', title: 'Sliding window: a fixed size' },
      { id: 'sliding-window-variable', title: 'Sliding window: growing and shrinking' },
    ],
  },
  {
    id: 'prefix-sums',
    title: 'Prefix sums',
    level: 'intermediate',
    summary: 'Keeping running totals so the sum of any stretch takes one subtraction.',
    analogy: 'The distance counter in a car: trip length is the end reading minus the start reading.',
    topics: ['prefix-sums'],
    lessons: [
      { id: 'prefix-sums-intro', title: 'Prefix sums: range totals in one step' },
    ],
  },
  {
    id: 'binary-search-patterns',
    title: 'Binary search patterns',
    level: 'intermediate',
    summary: 'Halving the possibilities again and again, in problems that do not look like searching.',
    analogy: 'The number-guessing game: "higher" or "lower" throws away half the numbers each time.',
    topics: ['binary-search-patterns'],
    lessons: [
      { id: 'binary-search-variations', title: 'Binary search patterns: first, last and where it goes' },
      { id: 'searching-on-the-answer', title: 'Searching on the answer' },
    ],
  },
  {
    id: 'backtracking',
    title: 'Backtracking',
    level: 'intermediate',
    summary: 'Trying choices one at a time and undoing a choice as soon as it cannot work.',
    analogy: 'Finding a way through a maze: at a dead end, step back and take the next path.',
    topics: ['backtracking'],
    lessons: [
      { id: 'backtracking-intro', title: 'Backtracking: finding a way through a maze' },
      { id: 'subsets', title: 'Subsets: take it or leave it' },
      { id: 'permutations', title: 'Permutations: every possible order' },
      { id: 'n-queens', title: 'N-Queens: pieces that must not clash' },
    ],
  },
  {
    id: 'trees',
    title: 'Trees and binary trees',
    level: 'intermediate',
    summary: 'Information that branches: one item at the top, with items beneath it, and items beneath those.',
    analogy: 'A family tree, or folders inside folders on a computer.',
    topics: ['trees-and-binary-trees'],
    lessons: [
      { id: 'trees-intro', title: 'Trees: one node at the top, branching down' },
      { id: 'binary-trees', title: 'Binary trees: at most two children' },
      { id: 'tree-traversals-depth-first', title: 'Depth-first traversals: pre-order, in-order, post-order' },
      { id: 'tree-traversal-level-order', title: 'Level-order traversal: one level at a time' },
      { id: 'tree-height-and-depth', title: 'Height and depth: how tall a tree is' },
    ],
  },
  {
    id: 'binary-search-trees',
    title: 'Binary search trees',
    level: 'intermediate',
    summary: 'A tree that keeps its items in order, so finding one means following a single path down.',
    analogy: 'A game of "smaller goes left, larger goes right" played from the top.',
    topics: ['binary-search-trees'],
    lessons: [
      { id: 'binary-search-trees-intro', title: 'Binary search trees: smaller left, bigger right' },
      { id: 'bst-insert-and-search', title: 'Searching and inserting in a binary search tree' },
      { id: 'bst-delete', title: 'Deleting from a binary search tree' },
      { id: 'balanced-trees', title: 'Balanced trees: why the shape matters' },
      { id: 'lowest-common-ancestor', title: 'The lowest common ancestor' },
    ],
  },
  {
    id: 'heaps',
    title: 'Heaps and priority queues',
    level: 'intermediate',
    summary: 'A structure that can always hand you the most important item next.',
    analogy: 'A hospital waiting room, where the most urgent patient is seen first.',
    topics: ['heaps-and-priority-queues'],
    lessons: [
      { id: 'heaps-intro', title: 'Heaps: the most urgent item always on top' },
      { id: 'heap-as-an-array', title: 'A heap is an array' },
      { id: 'heap-insert-and-extract', title: 'Inserting into a heap and taking the top' },
      { id: 'building-a-heap', title: 'Building a heap in one pass' },
      { id: 'heap-sort', title: 'Heap sort' },
      { id: 'priority-queues', title: 'Priority queues at work: the k largest and merging lists' },
    ],
  },
  {
    id: 'tries',
    title: 'Tries',
    level: 'intermediate',
    summary: 'A tree of letters, where words that start the same way share the same path.',
    analogy: 'Autocomplete on a phone: type "ca" and it already knows "cat", "car" and "cake".',
    topics: ['tries'],
    lessons: [
      { id: 'tries-intro', title: 'Tries: words that share their beginnings' },
      { id: 'trie-operations', title: 'Searching, prefixes and removing in a trie' },
    ],
  },
  {
    id: 'graphs',
    title: 'Graphs and graph traversal',
    level: 'intermediate',
    summary: 'Things joined by connections, and the two basic ways of exploring them: breadth-first and depth-first search.',
    analogy: 'Cities joined by roads, or friends in a social network.',
    topics: ['graphs-and-graph-traversal', 'bfs-and-dfs'],
    lessons: [
      { id: 'graphs-intro', title: 'Graphs: things joined by links' },
      { id: 'graph-representations', title: 'Writing a graph down: lists, a table, a list of links' },
      { id: 'breadth-first-search', title: 'Breadth-first search: nearest first' },
      { id: 'depth-first-search', title: 'Depth-first search: as deep as you can go' },
      { id: 'connected-components', title: 'Connected components: the separate pieces' },
      { id: 'graph-cycles', title: 'Cycles in graphs' },
      { id: 'grid-traversal', title: 'Grids are graphs: flood fill and islands' },
    ],
  },
  {
    id: 'greedy',
    title: 'Greedy algorithms',
    level: 'intermediate',
    summary: 'Taking the best-looking choice at every step, and knowing when that is safe.',
    analogy: 'Giving change using the largest coins first.',
    topics: ['greedy-algorithms'],
    lessons: [
      { id: 'greedy-intro', title: 'Greedy algorithms: the best-looking choice, step by step' },
      { id: 'interval-scheduling', title: 'Interval scheduling: as many meetings as fit' },
      { id: 'jump-game', title: 'The jump game: how far can you reach?' },
      { id: 'when-greedy-fails', title: 'When greedy fails, and how to tell' },
    ],
  },
  {
    id: 'bit-manipulation',
    title: 'Bit manipulation',
    level: 'intermediate',
    summary: 'Working directly with the ones and zeros a computer stores numbers as.',
    analogy: 'A row of light switches, each either on or off.',
    topics: ['bit-manipulation'],
    lessons: [
      { id: 'binary-numbers', title: 'Binary numbers: a row of switches' },
      { id: 'bitwise-operators', title: 'Bitwise operators: AND, OR, XOR, NOT and shifts' },
      { id: 'bit-tricks', title: 'Bit tricks: test, set, clear and flip' },
      { id: 'xor-patterns', title: 'XOR patterns: the number left over' },
      { id: 'bitmasks-for-subsets', title: 'Bitmasks: every subset as a number' },
    ],
  },

  // ------------------------------------------------------------ advanced ---
  {
    id: 'topological-sort',
    title: 'Topological sorting',
    level: 'advanced',
    summary: 'Putting tasks in a workable order when some must be finished before others can start.',
    analogy: 'Getting dressed: socks before shoes.',
    topics: ['topological-sorting'],
    lessons: [
      { id: 'topological-sort-intro', title: 'Topological sort: an order that respects every link' },
    ],
  },
  {
    id: 'shortest-paths',
    title: 'Shortest path algorithms',
    level: 'advanced',
    summary: 'Finding the cheapest route between two points in a network.',
    analogy: 'A map app choosing the quickest way home.',
    topics: ['shortest-path-algorithms'],
    lessons: [
      { id: 'shortest-path-intro', title: 'Shortest paths: the cheapest way from here to there' },
      { id: 'dijkstra', title: 'Dijkstra’s algorithm' },
      { id: 'bellman-ford', title: 'Bellman–Ford: when weights can be negative' },
      { id: 'floyd-warshall', title: 'Floyd–Warshall: every pair at once' },
    ],
  },
  {
    id: 'union-find',
    title: 'Disjoint Set Union',
    level: 'advanced',
    summary: 'Keeping track of which items belong to the same group as groups keep merging.',
    analogy: 'Friend groups joining up at a party.',
    topics: ['disjoint-set-union'],
    lessons: [
      { id: 'union-find-intro', title: 'Union-find: groups that keep merging' },
    ],
  },
  {
    id: 'minimum-spanning-trees',
    title: 'Minimum spanning trees',
    level: 'advanced',
    summary: 'Connecting everything in a network using the least total cost.',
    analogy: 'Wiring every house in a village with as little cable as possible.',
    topics: ['minimum-spanning-trees'],
    lessons: [
      { id: 'minimum-spanning-trees-intro', title: 'Spanning trees: joining everything for the least cost' },
      { id: 'kruskal', title: 'Kruskal’s algorithm' },
      { id: 'prim', title: 'Prim’s algorithm' },
    ],
  },
  {
    id: 'dynamic-programming',
    title: 'Dynamic programming',
    level: 'advanced',
    summary: 'Solving a big problem by solving small ones once and remembering the answers.',
    analogy: 'Writing an answer down so you never have to work it out twice.',
    topics: ['dynamic-programming'],
    lessons: [
      { id: 'dp-intro', title: 'Dynamic programming: never work anything out twice' },
      { id: 'memoization-vs-tabulation', title: 'Memoization and tabulation' },
      { id: 'climbing-stairs', title: 'Climbing stairs: counting the ways' },
      { id: 'house-robber', title: 'House robber: take it or leave it' },
      { id: 'coin-change', title: 'Coin change: the fewest coins, for real' },
      { id: 'knapsack', title: 'The knapsack: the best value that fits' },
      { id: 'longest-common-subsequence', title: 'The longest common subsequence' },
      { id: 'longest-increasing-subsequence', title: 'The longest increasing subsequence' },
      { id: 'edit-distance', title: 'Edit distance: from one word to another' },
      { id: 'grid-paths', title: 'Paths through a grid' },
    ],
  },
  {
    id: 'monotonic-structures',
    title: 'Monotonic stacks and queues',
    level: 'advanced',
    summary: 'A stack or queue kept in sorted order, for answering "what is the next bigger one?" quickly.',
    analogy: 'Standing in a crowd and looking for the next person taller than you.',
    topics: ['monotonic-stacks-and-queues'],
    lessons: [
      { id: 'monotonic-stack', title: 'Monotonic stacks: the next greater number' },
      { id: 'largest-rectangle-in-histogram', title: 'The largest rectangle in a histogram' },
      { id: 'monotonic-queue', title: 'Monotonic queues: the largest in every window' },
    ],
  },
  {
    id: 'advanced-strings',
    title: 'Advanced string algorithms',
    level: 'advanced',
    summary: 'Finding a piece of text inside a much longer one without rereading what you have already seen.',
    analogy: 'Searching a whole book for one phrase.',
    topics: ['advanced-string-algorithms'],
    lessons: [
      { id: 'pattern-matching-intro', title: 'Pattern matching: finding a word in a text' },
      { id: 'kmp', title: 'The KMP algorithm: never step back' },
      { id: 'rabin-karp', title: 'Rabin–Karp: matching by fingerprints' },
      { id: 'z-algorithm', title: 'The Z-algorithm: how far each place matches the start' },
    ],
  },
  {
    id: 'advanced-patterns',
    title: 'Advanced algorithm patterns',
    level: 'advanced',
    summary: 'More problem-solving shapes worth recognising, from overlapping time slots to answering range questions fast.',
    analogy: 'A toolbox: half the skill is knowing which tool fits the job.',
    topics: ['advanced-algorithm-patterns'],
    lessons: [
      { id: 'merge-intervals', title: 'Merging intervals' },
      { id: 'divide-and-conquer', title: 'Divide and conquer: counting inversions' },
      { id: 'line-sweep', title: 'Line sweep: one pass along the timeline' },
      { id: 'matrix-patterns', title: 'Matrix patterns: spirals and quarter turns' },
      { id: 'fenwick-trees', title: 'Fenwick trees: running totals that can change' },
      { id: 'segment-trees', title: 'Segment trees: the total of any stretch' },
    ],
  },
  {
    id: 'interview-strategies',
    title: 'Interview problem-solving strategies',
    level: 'advanced',
    summary: 'A calm, repeatable way to approach a problem you have never seen, out loud, with someone watching.',
    analogy: "A pilot's checklist: the same steps every time, whatever the weather.",
    topics: ['interview-problem-solving-strategies'],
    lessons: [
      { id: 'the-seven-steps', title: 'The seven steps: a method for any problem' },
      { id: 'thinking-out-loud', title: 'Thinking out loud: letting the interviewer follow you' },
      { id: 'edge-case-checklist', title: 'The edge case checklist: inputs that break code' },
      { id: 'recognising-patterns', title: 'Recognising patterns: which technique a problem wants' },
    ],
  },
  {
    id: 'competitive-programming',
    title: 'Competitive programming fundamentals',
    level: 'advanced',
    summary: 'Solving problems correctly and quickly, against the clock.',
    analogy: 'Chess with a timer: thinking well is not enough, you also have to be fast.',
    topics: ['competitive-programming-fundamentals'],
    lessons: [
      { id: 'reading-constraints', title: 'Reading the constraints' },
      { id: 'number-theory-basics', title: 'Number theory: divisors, primes and remainders' },
      { id: 'contest-habits', title: 'Contest habits: test against brute force' },
    ],
  },
]

/** Every module, numbered from 1 in teaching order. */
export const modules = Object.freeze(
  definitions.map((module, index) =>
    Object.freeze({
      ...module,
      lessons: Object.freeze(module.lessons.map((lesson) => Object.freeze({ ...lesson }))),
      order: index + 1,
    }),
  ),
)

/** True once a module has at least one lesson a learner can open. */
export function isBuilt(module) {
  return module.lessons.length > 0
}

/** The levels, each with its modules in teaching order. */
export function modulesByLevel() {
  return levels.map((level) => ({
    ...level,
    modules: modules.filter((module) => module.level === level.id),
  }))
}

/** Honest totals for the whole curriculum, counted from the data above. */
export function curriculumTotals() {
  return {
    modules: modules.length,
    builtModules: modules.filter(isBuilt).length,
    lessons: modules.reduce((total, module) => total + module.lessons.length, 0),
  }
}
