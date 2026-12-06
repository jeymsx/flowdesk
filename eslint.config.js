import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';

const unusedVarsOptions = { varsIgnorePattern: '^_', argsIgnorePattern: '^_', caughtErrors: 'none' };

export default defineConfig([
  { ignores: ['dist', 'dev-dist', 'test-results', 'playwright-report'] },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: '18.3' } },
    plugins: { react, 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react/prop-types': 'off',
      'react/no-unescaped-entities': 'off',
      'no-console': 'error',
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', unusedVarsOptions],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Design-system guards: sizes come from the type scale, not one-off values.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/(^|\\s)([a-z0-9-]+:)*text-\\[\\d/]',
          message: 'Use a type-scale size (text-xs … text-10xl); text-xs (12px) is the minimum.',
        },
        {
          selector: 'TemplateElement[value.raw=/(^|\\s)([a-z0-9-]+:)*text-\\[\\d/]',
          message: 'Use a type-scale size (text-xs … text-10xl); text-xs (12px) is the minimum.',
        },
        {
          selector: 'Literal[value=/(^|\\s)([a-z0-9-]+:)*-?z-(\\d|\\[)/]',
          message: 'Use a named layer from src/components/ui/layers.ts (z-raised … z-toast).',
        },
        {
          selector: 'TemplateElement[value.raw=/(^|\\s)([a-z0-9-]+:)*-?z-(\\d|\\[)/]',
          message: 'Use a named layer from src/components/ui/layers.ts (z-raised … z-toast).',
        },
      ],
    },
  },
  {
    // TypeScript: the parser and recommended rules on top of everything above
    // (design guards included). tsc reports undefined names, so no-undef is off.
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended],
    rules: {
      'no-undef': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', unusedVarsOptions],
    },
  },
]);
