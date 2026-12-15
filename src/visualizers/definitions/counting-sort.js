// Counting sort: count each value, work out where each value's block starts, place every item.
import { sortDefinition } from '../sortDefinition'

export default sortDefinition({
  id: 'counting-sort',
  sort: 'counting',
  title: 'Counting sort: counting instead of comparing',
  example: [3, 1, 4, 1, 5, 9, 2, 6],
  min: 0,
  max: 9,
  sorted: [0, 1, 2, 4, 5, 6, 8, 9],
  duplicates: [2, 7, 2, 2, 7, 4, 7, 2],
  complexity: {
    time: 'One pass to count, one over the possible values, one to place: n + k steps for n items with values from 0 to k. No comparisons at all.',
    space: 'A counter for every possible value and a result array: n + k extra places.',
  },
})
