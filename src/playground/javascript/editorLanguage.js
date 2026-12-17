// JavaScript for the editor: the grammar (from @lezer/javascript, the same
// one the runner reads code with), its colouring, and the indentation rules.
//
// This is the part of @codemirror/lang-javascript the playground needs,
// written out here. That package also brings completion and code checking,
// which the playground does not use and which would double the editor's size.
import { LRLanguage, LanguageSupport, continuedIndent, delimitedIndent, flatIndent, foldInside, foldNodeProp, indentNodeProp } from '@codemirror/language'
import { parser } from '@lezer/javascript'

export const javascriptLanguage = LRLanguage.define({
  name: 'javascript',
  parser: parser.configure({
    props: [
      indentNodeProp.add({
        IfStatement: continuedIndent({ except: /^\s*({|else\b)/ }),
        TryStatement: continuedIndent({ except: /^\s*({|catch\b|finally\b)/ }),
        LabeledStatement: flatIndent,
        SwitchBody(context) {
          const after = context.textAfter
          const closed = /^\s*\}/.test(after)
          const isCase = /^\s*(case|default)\b/.test(after)
          return context.baseIndent + (closed ? 0 : isCase ? 1 : 2) * context.unit
        },
        Block: delimitedIndent({ closing: '}' }),
        ArrowFunction: (context) => context.baseIndent + context.unit,
        'TemplateString BlockComment': () => null,
        'Statement Property': continuedIndent({ except: /^\s*{/ }),
      }),
      foldNodeProp.add({
        'Block ClassBody SwitchBody ObjectExpression ArrayExpression': foldInside,
        BlockComment: (tree) => ({ from: tree.from + 2, to: tree.to - 2 }),
      }),
    ],
  }),
  languageData: {
    closeBrackets: { brackets: ['(', '[', '{', "'", '"', '`'] },
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
    indentOnInput: /^\s*(?:case |default:|\{|\})$/,
    wordChars: '$',
  },
})

/** What the editor is given for JavaScript. */
export function javascriptSupport() {
  return new LanguageSupport(javascriptLanguage)
}
