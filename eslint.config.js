import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2021,
      },
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
      },
    },
  },
  {
    ignores: ['dist', 'dist-electron', 'node_modules', '.git', '.github', '.central-workflow', 'release', 'coverage'],
  },
  {
    rules: {
      'quotes': ['error', 'single'],
      'no-var': 'error',
      'prefer-const': 'error',
      'semi': ['error', 'always'],
      'no-trailing-spaces': ['error'],
      'brace-style': ['error', '1tbs', { 'allowSingleLine': true }],
      'space-before-blocks': 'error',
      'comma-dangle': ['error', 'always-multiline'],
      'comma-spacing': 'error',
      'comma-style': 'error',
      'spaced-comment': 'error',
      'no-multi-spaces': 'error',
      'no-multiple-empty-lines': ['error', { 'max': 2, 'maxEOF': 1, 'maxBOF': 0 }],
      'no-lonely-if': 'error',
      'object-curly-spacing': ['error', 'always'],
      'max-statements-per-line': ['error', { 'max': 2 }],
      'arrow-spacing': ['warn', { 'before': true, 'after': true }],
      'curly': ['error', 'multi-line', 'consistent'],
      'dot-location': ['error', 'property'],
      'keyword-spacing': 'error',
      'max-nested-callbacks': ['error', { 'max': 4 }],
      'space-in-parens': 'error',
      'space-infix-ops': 'error',
      'space-unary-ops': 'error',
      'yoda': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-empty-function': ['error', {
        'allow': ['constructors', 'methods', 'overrideMethods'],
      }],
      '@typescript-eslint/no-shadow': ['error', {
        'allow': ['err', 'resolve', 'reject'],
      }],
      'vue/multi-word-component-names': 'off',
    },
  },
);
