import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', '.backups/'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.browser } },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
    },
  },
  { files: ['*.config.js', 'scripts/**/*.{js,mjs}'], languageOptions: { globals: { ...globals.node } } },
];
