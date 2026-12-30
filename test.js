const assert = require('node:assert')
const { Linter } = require('eslint')
const plugin = require('./index.js')

const fix = (code) =>
  new Linter().verifyAndFix(code, [
    { languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } },
    plugin.configs.recommended,
  ]).output

const cases = [
  ['<A foo={foo} />', '<A {...{ foo }} />'],
  ['<A x={1} a={a} b={b} c={c} />', '<A x={1} {...{ a, b, c }} />'],
  ['<A {...{ a }} b={b} />', '<A {...{ a, b }} />'],
  ['<A a={a} {...{ b }} />', '<A {...{ a, b }} />'],
  ['<A a={a} x={1} b={b} />', '<A {...{ a, b }} x={1} />'],
  ['<A a={a} {...p} b={b} />', '<A {...{ a }} {...p} {...{ b }} />'],
  ['<A a={a} /* hi */ b={b} />', '<A {...{ a }} /* hi */ {...{ b }} />'],
]
for (const [from, to] of cases) assert.equal(fix(from), to)

for (const same of [
  '<A key={key} ref={ref} />',
  '<A foo={bar} baz={o.baz} on s="s" x:y={y} />',
  '<A a={/* hi */ a} />',
])
  assert.equal(fix(same), same)

console.log('ok')
