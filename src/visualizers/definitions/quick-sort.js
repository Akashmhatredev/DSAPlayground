// Quick sort: put a pivot in its final place, smaller items before it, then repeat on each side.
import { DUPLICATES, SORTED, sortDefinition } from '../sortDefinition'

export default sortDefinition({
  id: 'quick-sort',
  sort: 'quick',
  title: 'Quick sort: place a pivot, then sort each side',
  example: [7, 2, 9, 4, 3, 8, 5],
  sorted: SORTED,
  duplicates: DUPLICATES,
  complexity: {
    time: 'When each pivot lands near the middle, about n × log₂ n comparisons. An array already in order makes every pivot the largest: about n²/2.',
    space: 'No second array, but each call waits for the calls it makes: from about log₂ n to n of them at once.',
  },
})
