import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import svelte from 'eslint-plugin-svelte'
import globals from 'globals'
import ts from 'typescript-eslint'
import svelteConfig from './svelte.config.js'

export default defineConfig([
  globalIgnores(['dist', '.claude', '.agents']),
  js.configs.recommended,
  ts.configs.strict,
  svelte.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // TypeScript already reports unknown names.
      'no-undef': 'off',
      // Says “this can't be missing” where noUncheckedIndexedAccess can't tell.
      '@typescript-eslint/no-non-null-assertion': 'off',
      // State here is replaced, not edited in place, so plain classes will do.
      'svelte/prefer-svelte-reactivity': 'off',
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: {
      parserOptions: { parser: ts.parser, svelteConfig },
    },
  },
  {
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '/(state|ui|features)/',
              message: 'The domain must not depend on the interface.',
            },
          ],
        },
      ],
    },
  },
])
