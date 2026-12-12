// A chain of conditions choosing one branch: the grade program from the
// third lesson, for any score.
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

function trace({ score }) {
  const code = `const score = ${score}
let grade

if (score >= 90) {
  grade = 'A'
} else if (score >= 70) {
  grade = 'B'
} else {
  grade = 'C'
}

console.log(grade)
`
  const recorder = createRecorder({ code })
  let grade

  recorder.step({
    line: 1,
    operation: 'declare',
    note: `Declare score and assign it ${score}.`,
    variables: { score },
  })
  recorder.step({
    line: 2,
    operation: 'declare',
    note: 'Declare grade with no value yet. Which value it gets is about to be decided.',
    variables: { score, grade },
  })

  const first = score >= 90
  recorder.step({
    line: 4,
    operation: 'condition',
    note: `First condition: is ${score} at least 90? ${first ? 'Yes, it is true, so this branch runs.' : 'No, it is false, so this branch is skipped.'}`,
    variables: { score, grade },
    active: ['score'],
  })

  if (first) {
    grade = 'A'
    recorder.step({ line: 5, operation: 'assign', note: "Assign 'A' to grade. The other two branches will not run.", variables: { score, grade } })
  } else {
    const second = score >= 70
    recorder.step({
      line: 6,
      operation: 'condition',
      note: `Next condition: is ${score} at least 70? ${second ? 'Yes, it is true, so this branch runs.' : 'No, it is false, so this branch is skipped too.'}`,
      variables: { score, grade },
      active: ['score'],
    })

    if (second) {
      grade = 'B'
      recorder.step({ line: 7, operation: 'assign', note: "Assign 'B' to grade. The else branch will not run.", variables: { score, grade } })
    } else {
      recorder.step({
        line: 8,
        operation: 'else',
        note: 'Every condition was false, so the else branch runs. It asks no question of its own.',
        variables: { score, grade },
      })
      grade = 'C'
      recorder.step({ line: 9, operation: 'assign', note: "Assign 'C' to grade.", variables: { score, grade } })
    }
  }

  recorder.step({
    line: 12,
    operation: 'print',
    note: `The branches have joined up again. Print what grade holds: ${grade}.`,
    variables: { score, grade },
    active: ['grade'],
    printed: [grade],
  })

  return recorder.finish({ answer: grade, text: `A score of ${score} gets the grade ${grade}.` })
}

export default {
  id: 'grade-branch',
  title: 'A condition choosing a branch',
  views: ['variables'],
  inputs: [{ name: 'score', label: 'Score', kind: 'number', min: 0, max: 100, hint: 'A whole number from 0 to 100.' }],
  presets: [
    { label: 'The example', input: { score: 72 } },
    { label: 'A top score', input: { score: 95 } },
    { label: 'Exactly 90', input: { score: 90 } },
    { label: 'Exactly 70', input: { score: 70 } },
    { label: 'Just under 70', input: { score: 69 } },
    { label: 'Zero', input: { score: 0 } },
  ],
  random: () => ({ score: randomInteger(0, 100) }),
  complexity: {
    time: 'At most two questions, whatever the score. The work depends on the number of conditions, not on the size of the number.',
    space: 'Two variables. A true or false is used at once and not kept.',
  },
  trace,
}
