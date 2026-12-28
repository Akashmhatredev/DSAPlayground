// The icon set. Every icon is drawn for this project on a 24 x 24 grid with
// square ends and sharp corners, to match the thick borders of the interface.
//
// `d` is the SVG path. `filled` icons are solid shapes; the rest are outlines.
// To add an icon, add an entry here; BaseIcon picks it up by name.

export const icons = Object.freeze({
  // Player controls
  play: { d: 'M7 4 20 12 7 20Z', filled: true },
  pause: { d: 'M6 4h4v16H6zM14 4h4v16h-4z', filled: true },
  stop: { d: 'M6 6h12v12H6z', filled: true },
  'step-forward': { d: 'M5 4 15 12 5 20ZM17 4h3v16h-3z', filled: true },
  'step-back': { d: 'M19 4 9 12 19 20ZM4 4h3v16H4z', filled: true },
  reset: { d: 'M6.34 6.34A8 8 0 1 1 4 12M6.3 2.3v4.2h4.2' },
  shuffle: { d: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3' },

  // Actions
  close: { d: 'M5 5 19 19M19 5 5 19' },
  check: { d: 'M4 12.5 9.5 18 20 6' },
  plus: { d: 'M12 5v14M5 12h14' },
  minus: { d: 'M5 12h14' },
  search: { d: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5l5 5' },
  menu: { d: 'M4 6h16M4 12h16M4 18h16' },
  bookmark: { d: 'M6 3h12v18l-6-5-6 5z' },

  // Direction
  'arrow-right': { d: 'M4 12h15M13 6l6 6-6 6' },
  'arrow-left': { d: 'M20 12H5M11 6l-6 6 6 6' },
  'arrow-up-right': { d: 'M7 17 17 7M9 7h8v8' },
  'chevron-down': { d: 'M5 9l7 7 7-7' },
  'chevron-right': { d: 'M9 5l7 7-7 7' },

  // Meaning
  info: { d: 'M4 4h16v16H4zM12 11v6M12 7v.5' },
  warning: { d: 'M12 3 22 20H2ZM12 9.5v5M12 17v.5' },
  idea: { d: 'M9 17v-2.3A6 6 0 1 1 15 14.7V17zM9 20.5h6' },
  mistake: { d: 'M4 4h16v16H4zM9 9l6 6M15 9l-6 6' },
  code: { d: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14' },
  clock: { d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2' },
  speaker: { d: 'M3 9h4l5-4v14l-5-4H3zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11' },
})

export const iconNames = Object.freeze(Object.keys(icons))
