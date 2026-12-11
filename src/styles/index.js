// The app's global styles, in the order they must load:
// fonts, then the tokens everything reads, then base styles and layout helpers.

// Fonts are bundled from npm packages and served from the app's own origin.
// Bricolage Grotesque is loaded with its width axis for the condensed headlines.
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import '@fontsource-variable/atkinson-hyperlegible-next/wght-italic.css'
import '@fontsource-variable/atkinson-hyperlegible-mono/wght.css'
import '@fontsource-variable/shantell-sans/wght.css'

import './tokens.css'
import './base.css'
import './layout.css'
import './figures.css'
