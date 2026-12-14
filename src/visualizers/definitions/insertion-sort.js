// Insertion sort: take the next item and slide it back into place among those before it.
import { DUPLICATES, SORTED, sortDefinition } from '../sortDefinition'

export default sortDefinition({
  id: 'insertion-sort',
  sort: 'insertion',
  title: 'Insertion sort: slotting each card into the sorted hand',
  example: [7, 2, 9, 4, 3],
  sorted: SORTED,
  duplicates: DUPLICATES,
  complexity: {
    time: 'Each item is compared with the ones before it until it finds its place: about n²/2 comparisons reversed, only n − 1 already in order.',
    space: 'One held item and a few variables: the items move where they are.',
  },
})
