// Turns `foo={foo}` into `{...{ foo }}`, merging an element's props into `{...{ foo, bar }}`

// React treats these specially, and a spread `key` triggers a warning
const SKIP = ['key', 'ref']

const redundant = (a) =>
  a.type === 'JSXAttribute' &&
  a.value?.expression?.type === 'Identifier' &&
  a.name.name === a.value.expression.name &&
  !SKIP.includes(a.name.name)

const isShorthandSpread = (a) =>
  a.type === 'JSXSpreadAttribute' &&
  a.argument.type === 'ObjectExpression' &&
  a.argument.properties.length > 0 &&
  a.argument.properties.every((p) => p.shorthand)

const spread = (names) => `{...{ ${names.join(', ')} }}`

const rule = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    schema: [],
    messages: { shorthand: 'Use {...{ {{name}} }}' },
  },
  create(context) {
    const src = context.sourceCode ?? context.getSourceCode() // getSourceCode is for ESLint 8
    const hasComment = (a) => src.getCommentsInside(a).length

    return {
      JSXAttribute(node) {
        if (!redundant(node)) return
        const { name } = node.name
        const attrs = node.parent.attributes

        context.report({
          node,
          messageId: 'shorthand',
          data: { name },
          fix(fixer) {
            if (hasComment(node)) return null
            /*
            Gather every shorthand prop on the element into one spread. If another spread or a
            comment is in the way, moving props could change the result, so leave each in place.
            */
            const group = attrs.filter((a) => redundant(a) || isShorthandSpread(a))
            const blocked =
              hasComment(node.parent) ||
              attrs.some((a) => a.type === 'JSXSpreadAttribute' && !isShorthandSpread(a))
            if (blocked) return fixer.replaceText(node, spread([name]))
            const names = group.flatMap((a) =>
              redundant(a) ? [a.name.name] : a.argument.properties.map((p) => p.key.name),
            )
            return [
              fixer.replaceText(group[0], spread(names)),
              ...group
                .slice(1)
                .map((a) => fixer.removeRange([src.getTokenBefore(a).range[1], a.range[1]])),
            ]
          },
        })
      },
    }
  },
}

const plugin = {
  meta: { name: 'eslint-plugin-jsx-prop-shorthand' },
  rules: { shorthand: rule },
  configs: {},
}
const rules = { 'jsx-prop-shorthand/shorthand': 'error' }
plugin.configs.recommended = { plugins: { 'jsx-prop-shorthand': plugin }, rules }
plugin.configs.legacy = { plugins: ['jsx-prop-shorthand'], rules }

module.exports = plugin
