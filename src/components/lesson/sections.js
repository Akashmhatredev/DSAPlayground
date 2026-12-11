// The sections of a lesson page, in the order a learner reads them. The page
// and its "On this page" list are both built from this, so they cannot drift.
//
// Three more sections join when their engines exist: the animated
// demonstration, the experiment and the quiz. Until then they are not listed
// and the page shows nothing in their place.
export const lessonSections = Object.freeze([
  { id: 'new-words', title: 'New words' },
  { id: 'introduction', title: 'What this is about' },
  { id: 'why', title: 'Why it exists' },
  { id: 'everyday-picture', title: 'An everyday picture' },
  { id: 'plain-words', title: 'In plain words' },
  { id: 'precise-version', title: 'The precise version' },
  { id: 'picture', title: 'The picture' },
  { id: 'code', title: 'The code, line by line' },
  { id: 'time', title: 'Time: how much work?' },
  { id: 'space', title: 'Space: how much memory?' },
  { id: 'good-and-bad', title: 'Good points and bad points' },
  { id: 'mistakes', title: 'Common mistakes' },
  { id: 'uses', title: 'Where it is used' },
  { id: 'interview', title: 'Interview questions' },
  { id: 'practice', title: 'Practice' },
  { id: 'summary', title: 'Summary' },
  { id: 'related', title: 'Where to go next' },
])
