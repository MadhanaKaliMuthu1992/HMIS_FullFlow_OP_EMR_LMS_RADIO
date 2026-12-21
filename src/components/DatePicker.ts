import { Page } from '@playwright/test';

export class DatePicker {
  constructor(private readonly page: Page) {}

  async fill(selector: string, date: string): Promise<void> {
    await this.page.locator(selector).fill(date);
  }
}
