// Standalone types, since ESLint 8 ships none and later versions' types differ
type Rules = { 'jsx-prop-shorthand/shorthand': 'error' }

type Plugin = {
  meta: { name: string }
  rules: { shorthand: { meta: { type: 'suggestion'; fixable: 'code' }; create(context: any): any } }
  configs: {
    recommended: { plugins: { 'jsx-prop-shorthand': Plugin }; rules: Rules }
    legacy: { plugins: string[]; rules: Rules }
  }
}

declare const plugin: Plugin
export = plugin
