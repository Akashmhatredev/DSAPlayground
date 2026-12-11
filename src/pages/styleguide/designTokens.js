// The design tokens, read from the text of the real stylesheet. The styleguide
// documents whatever tokens.css contains, so the two cannot drift apart.
import css from '@/styles/tokens.css?raw'
import { parseTokens } from '@/utils/tokens'

export const tokens = parseTokens(css)
