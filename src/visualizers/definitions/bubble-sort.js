// Bubble sort: compare neighbours, swap them when they are the wrong way round.
import { DUPLICATES, SORTED, sortDefinition } from '../sortDefinition'

export default sortDefinition({
  id: 'bubble-sort',
  sort: 'bubble',
  title: 'Bubble sort: neighbours swap until the largest is last',
  example: [5, 1, 4, 2, 8],
  sorted: SORTED,
  duplicates: DUPLICATES,
  complexity: {
    time: 'Up to n − 1 passes of up to n − 1 comparisons: twice the items, about four times the work. An array already in order takes one pass.',
    space: 'Only a few variables: the items are swapped where they are.',
  },
})
