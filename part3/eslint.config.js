const globals = require('globals')
const js = require('@eslint/js')

module.exports = [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
      ecmaVersion: 'latest',
    },
    rules: {
      'no-unused-vars': 'warn',
    },
  },
  {
    ignores: ['dist/**'],
  },
]
