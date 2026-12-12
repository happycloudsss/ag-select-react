import tseslint from 'typescript-eslint'
import prettierConfig from 'eslint-config-prettier'

export default tseslint.config(
  { ignores: ['dist/', 'example/dist/', 'example/node_modules/'] },
  ...tseslint.configs.recommended,
  prettierConfig,
  {
    rules: {
      // The adapter layer legitimately needs escape hatches around framework typings.
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
)
