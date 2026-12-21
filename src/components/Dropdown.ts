import { Page } from '@playwright/test';

export class Dropdown {
  constructor(private readonly page: Page) {}

  async selectAutocomplete(
    inputSelector: string,
    value: string,
    optionText: string
  ): Promise<void> {
    await this.page.locator(inputSelector).fill(value);
    await this.page.locator('li[role="button"]', { hasText: optionText }).click();
  }
}
