import pluginVitest from '@vitest/eslint-plugin';
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import { globalIgnores } from 'eslint/config';
import pluginPlaywright from 'eslint-plugin-playwright';
import pluginVue from 'eslint-plugin-vue';
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility';

export default defineConfigWithVueTs(
  globalIgnores(['dist', 'playwright-report', 'test-results']),
  pluginVue.configs['flat/recommended'],
  pluginVueA11y.configs['flat/recommended'],
  { rules: { 'vuejs-accessibility/no-redundant-roles': ['error', { ul: ['list'] }] } },
  vueTsConfigs.strictTypeChecked,
  {
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  { ...pluginPlaywright.configs['flat/recommended'], files: ['e2e/**'] },
  { ...pluginVitest.configs.recommended, files: ['src/**/*.test.ts'] },
  skipFormatting,
);
