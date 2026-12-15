// Selection sort: find the smallest of the rest, swap it to the front of the rest.
import { DUPLICATES, SORTED, sortDefinition } from '../sortDefinition'

export default sortDefinition({
  id: 'selection-sort',
  sort: 'selection',
  title: 'Selection sort: pick the smallest of the rest, again and again',
  example: [5, 8, 5, 2, 9],
  sorted: SORTED,
  duplicates: DUPLICATES,
  complexity: {
    time: 'Always n(n − 1)/2 comparisons, whatever the order: twice the items, about four times the work. At most n − 1 swaps.',
    space: 'Only a few variables: the items are swapped where they are.',
  },
})
