import { defineConfig, globalIgnores } from 'eslint/config';
import typescriptEslint from '@typescript-eslint/eslint-plugin';
import globals from 'globals';
import tsParser from '@typescript-eslint/parser';
import vuePlugin from 'eslint-plugin-vue';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import { FlatCompat } from '@eslint/eslintrc';
// angular-eslint removed since this project uses Vue


const currentFileName = fileURLToPath(import.meta.url);
const currentDirName = path.dirname(currentFileName);
const compat = new FlatCompat({
    baseDirectory: currentDirName,
    recommendedConfig: js.configs.recommended,
    allConfig: js.configs.all,
});

// ─── Règles de style partagées ────────────────────────────────────────────────
const sharedStyleRules = {
    quotes: ['error', 'single'],
    'no-var': 'error',
    'prefer-const': 'error',
    semi: ['error', 'always'],
    'no-trailing-spaces': ['error'],
    'brace-style': ['error', '1tbs', { allowSingleLine: true }],
    'space-before-blocks': 'error',
    indent: ['off', 'tab'],
    'comma-dangle': ['error', 'always-multiline'],
    'comma-spacing': 'error',
    'comma-style': 'error',
    'spaced-comment': 'error',
    'no-multi-spaces': 'error',
    'no-multiple-empty-lines': ['error', { max: 2, maxEOF: 1, maxBOF: 0 }],
    'no-lonely-if': 'error',
    'no-inline-comments': 'off',
    'no-console': 'off',
    'object-curly-spacing': ['error', 'always'],
    'max-statements-per-line': ['error', { max: 2 }],
    'arrow-spacing': ['warn', { before: true, after: true }],
    curly: ['error', 'multi-line', 'consistent'],
    'dot-location': ['error', 'property'],
    'handle-callback-err': 'off',
    'keyword-spacing': 'error',
    'max-nested-callbacks': ['error', { max: 4 }],
    'space-in-parens': 'error',
    'space-infix-ops': 'error',
    'space-unary-ops': 'error',
    yoda: 'error',
};

export default defineConfig([
    // ─── Fichiers exclus du lint ──────────────────────────────────────────────
    globalIgnores([
        'dist/**/*',
        'scripts/**/*',
        '.github/**/*',
        '.documentation/**/*',
        'newTemplate/**/*', // HTML externe non-Angular
        'vitest.config.ts', // Config Vitest (paramètres inutilisés intentionnels)
        'src/vitest-jasmine.d.ts', // Déclarations de types internes Jasmine/Vitest,
        'src/test-setup.ts', // Setup pour les tests
    ]),

    // ─── TypeScript files ───────────────────────────────────────────────
    {
        files: ['**/*.ts'],

        extends: [
            ...compat.extends('eslint:recommended', 'plugin:@typescript-eslint/recommended'),
        ],

        plugins: {
            '@typescript-eslint': typescriptEslint,
        },

        languageOptions: {
            globals: {
                ...globals.node,
                ...globals.browser,
            },
            parser: tsParser,
            ecmaVersion: 2022,
            sourceType: 'module',
            parserOptions: {
                project: './tsconfig.json',
                tsconfigRootDir: currentDirName,
            },
        },

        rules: {
            ...sharedStyleRules,

            // TypeScript-specific rules
            '@typescript-eslint/no-non-null-assertion': 'off',
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/no-unused-vars': 'warn',
            'no-empty-function': 'off',
            '@typescript-eslint/no-empty-function': ['error', {
                allow: ['constructors', 'methods', 'overrideMethods'],
            }],
            'no-shadow': 'off',
            '@typescript-eslint/no-shadow': ['error', {
                allow: ['err', 'resolve', 'reject'],
            }],
        },
    },

    // ─── Vue single-file components ────────────────────────────────────────
    {
        files: ['**/*.vue'],

        extends: [
            'plugin:vue/vue3-recommended',
            ...compat.extends('eslint:recommended'),
        ],

        plugins: {
            vue: vuePlugin,
            '@typescript-eslint': typescriptEslint,
        },

        languageOptions: {
            parser: 'vue-eslint-parser',
            parserOptions: {
                parser: tsParser,
                project: './tsconfig.json',
                tsconfigRootDir: currentDirName,
                extraFileExtensions: ['.vue'],
                ecmaVersion: 2022,
                sourceType: 'module',
            },
            globals: {
                ...globals.node,
                ...globals.browser,
            },
        },

        rules: {
            ...sharedStyleRules,
            '@typescript-eslint/no-unused-vars': 'warn',
            // Vue-specific adjustments can go here
        },
    },

    // ─── Fichiers de config JS pur ────────────────────────────────────────────
    {
        files: ['*.mjs', '*.cjs', '*.js'],

        extends: [
            ...compat.extends('eslint:recommended'),
        ],

        languageOptions: {
            globals: {
                ...globals.node,
            },
            ecmaVersion: 2022,
            sourceType: 'module',
        },

        rules: {
            ...sharedStyleRules,
        },
    },
]);