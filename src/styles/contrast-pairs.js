// Every foreground and background combination the design system allows.
//
// `min` is the WCAG 2.1 AA threshold for that use: 4.5 for text, 3 for parts of
// the interface that are not text (borders, the focus ring, markers).
// tests/unit/tokens.test.js fails if any pair falls short, and the styleguide
// page lists them with their measured ratios. A component that needs a new
// combination adds it here first.

const TEXT = 4.5
const UI = 3

const surfaces = ['--surface-page', '--surface-raised', '--surface-sunk']
const onEverySurface = (foreground, min, use) =>
  surfaces.map((background) => ({ foreground, background, min, use }))

export const contrastPairs = [
  ...onEverySurface('--text', TEXT, 'Body text'),
  ...onEverySurface('--text-soft', TEXT, 'Secondary text'),
  ...onEverySurface('--text-link', TEXT, 'Links'),
  ...onEverySurface('--text-accent', TEXT, 'Accent-coloured text'),
  ...onEverySurface('--text-success', TEXT, 'Success text'),
  ...onEverySurface('--text-danger', TEXT, 'Error text'),

  { foreground: '--text-inverse', background: '--surface-inverse', min: TEXT, use: 'Text on ink' },
  { foreground: '--text-link-on-dark', background: '--surface-inverse', min: TEXT, use: 'Links on ink' },
  { foreground: '--text', background: '--accent', min: TEXT, use: 'Text on the orange fill' },
  { foreground: '--text-inverse', background: '--accent-2', min: TEXT, use: 'Text on the cobalt fill' },
  { foreground: '--text', background: '--highlight', min: TEXT, use: 'Text on a highlight' },
  { foreground: '--text-link', background: '--highlight', min: TEXT, use: 'Links on a highlight' },
  { foreground: '--text', background: '--state-success', min: TEXT, use: 'Text on a success fill' },
  { foreground: '--text', background: '--state-warning', min: TEXT, use: 'Text on a warning fill' },
  { foreground: '--text', background: '--state-danger', min: TEXT, use: 'Text on a danger fill' },
  { foreground: '--text', background: '--state-info', min: TEXT, use: 'Text on an info fill' },

  { foreground: '--viz-on-idle', background: '--viz-idle', min: TEXT, use: 'Visualizer: idle' },
  { foreground: '--viz-on-active', background: '--viz-active', min: TEXT, use: 'Visualizer: active' },
  { foreground: '--viz-on-compare', background: '--viz-compare', min: TEXT, use: 'Visualizer: compared' },
  { foreground: '--viz-on-done', background: '--viz-done', min: TEXT, use: 'Visualizer: done' },
  { foreground: '--viz-on-found', background: '--viz-found', min: TEXT, use: 'Visualizer: found' },
  { foreground: '--viz-on-discarded', background: '--viz-discarded', min: TEXT, use: 'Visualizer: discarded' },

  ...['--code-surface', '--code-line', '--editor-selection', '--editor-error'].flatMap((background) =>
    [
      ['--code-text', 'Code: plain text'],
      ['--code-keyword', 'Code: keywords'],
      ['--code-string', 'Code: strings'],
      ['--code-number', 'Code: numbers'],
      ['--code-literal', 'Code: true, false, null'],
      ['--code-comment', 'Code: comments'],
      ['--code-punctuation', 'Code: punctuation'],
    ].map(([foreground, use]) => ({ foreground, background, min: TEXT, use })),
  ),

  ...[
    ['--chart-1', 'Chart: first series'],
    ['--chart-2', 'Chart: second series'],
    ['--chart-3', 'Chart: third series'],
    ['--chart-axis', 'Chart: axes'],
    ['--growth-constant', 'Chart: constant growth'],
    ['--growth-logarithmic', 'Chart: logarithmic growth'],
    ['--growth-linear', 'Chart: linear growth'],
    ['--growth-linearithmic', 'Chart: linearithmic growth'],
    ['--growth-quadratic', 'Chart: quadratic growth'],
    ['--growth-exponential', 'Chart: exponential growth'],
    ['--growth-factorial', 'Chart: factorial growth'],
  ].map(([foreground, use]) => ({ foreground, background: '--surface-raised', min: UI, use })),

  ...onEverySurface('--line', UI, 'Borders'),
  ...onEverySurface('--focus', UI, 'Focus ring'),
  { foreground: '--focus-on-dark', background: '--surface-inverse', min: UI, use: 'Focus ring on ink' },
  { foreground: '--focus-on-dark', background: '--accent-2', min: UI, use: 'Focus ring on cobalt' },
  { foreground: '--focus', background: '--highlight', min: UI, use: 'Focus ring on a highlight' },
  { foreground: '--line', background: '--accent', min: UI, use: 'Borders and focus ring on orange' },
  { foreground: '--code-marker', background: '--code-surface', min: UI, use: 'Code: highlighted-line marker' },
  { foreground: '--code-marker', background: '--code-line', min: UI, use: 'Code: highlighted-line marker' },
  { foreground: '--code-marker', background: '--editor-selection', min: UI, use: 'Editor: cursor on selected text' },
  { foreground: '--code-marker', background: '--editor-error', min: UI, use: 'Editor: error-line marker' },
]
