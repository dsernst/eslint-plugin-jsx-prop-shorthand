# eslint-plugin-jsx-prop-shorthand

Rewrites repeated JSX props in shorthand, with an autofix:

```jsx
<Card title={title} count={count} />
<Card {...{ title, count }} />
```

All such props on an element are merged into one spread. `key` and `ref` are left alone.

## Setup

```sh
npm i -D github:dsernst/eslint-plugin-jsx-prop-shorthand
```

```js
// eslint.config.mjs
import shorthand from 'eslint-plugin-jsx-prop-shorthand'

export default [...existingConfig, shorthand.configs.recommended]
```

For `.eslintrc`, add `"plugin:jsx-prop-shorthand/legacy"` to `extends`.

Then run `eslint --fix`.
