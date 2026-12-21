import { expect, Locator, Page } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async waitForLoader(timeout = 15_000): Promise<void> {
    const loader = this.page.locator('.page-loader-wrapper');
    if (await loader.isVisible().catch(() => false)) {
      await loader.waitFor({ state: 'hidden', timeout }).catch(() => {});
    }
  }

  protected async waitForVisible(locator: Locator, timeout = 15_000): Promise<void> {
    await expect(locator).toBeVisible({ timeout });
  }
}
