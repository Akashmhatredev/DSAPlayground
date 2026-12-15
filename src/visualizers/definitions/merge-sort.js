// Merge sort: split in half, sort each half, merge the two halves.
import { DUPLICATES, SORTED, sortDefinition } from '../sortDefinition'

export default sortDefinition({
  id: 'merge-sort',
  sort: 'merge',
  title: 'Merge sort: split, sort the halves, merge',
  example: [38, 27, 43, 3, 9, 82, 10, 19],
  sorted: SORTED,
  duplicates: DUPLICATES,
  complexity: {
    time: 'About log₂ n levels of halving, and every level merges all n items: twice the items, a little over twice the work, whatever the order.',
    space: 'A merged array as long as the part being merged: up to n extra places.',
  },
})
