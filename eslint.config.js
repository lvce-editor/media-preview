import * as config from '@lvce-editor/eslint-config'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  ...config.default,
  ...config.recommendedVirtualDom,
  ...config.recommendedActions,
  ...config.recommendedTsconfig,
  {
    // The e2e Electron cache holds the downloaded application, which is not part of this repository.
    ignores: ['**/.test-with-playwright/**'],
  },
  {
    files: ['**/*.test.ts'],
    rules: {
      '@cspell/spellchecker': 'off',
      'sonarjs/no-floating-point-equality': 'off',
      'sonarjs/no-identical-functions': 'off',
      'unicorn/no-global-object-property-assignment': 'off',
      'unicorn/numeric-separators-style': 'off',
      'virtual-dom/no-inline-event-handlers': 'off',
      'virtual-dom/no-inline-style': 'off',
    },
  },
  {
    files: ['packages/extension/src/parts/Main/Main.ts'],
    rules: {
      'virtual-dom/prefer-state-destructuring': 'off',
    },
    // },
    // {
    // files: ['packages/extension/src/parts/RenderMediaPreview/RenderMediaPreview.ts'],
    // rules: {
    // 'virtual-dom/no-inline-style': 'off',
    // },
  },
  {
    // Test modules receive the harness API as an object whose members are not readonly. The test
    // harness repository disables this rule for the same reason.
    files: ['packages/e2e/**/*.ts', 'packages/e2e-integration/**/*.ts'],
    rules: {
      '@typescript-eslint/prefer-readonly-parameter-types': 'off',
    },
  },
  {
    // The pinned application supplies its own Node runtime.
    files: ['.github/workflows/integration.yml'],
    rules: { 'github-actions/node-version-file': 'off', 'github-actions/on': 'off' },
  },
])
