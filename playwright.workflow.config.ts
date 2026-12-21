import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config';

process.env.ALLURE_SCOPE = 'workflow';

export default defineConfig({
  ...baseConfig,
  testDir: './tests/workflows',
  testMatch: '**/complete-op-workflow.spec.ts'
});
