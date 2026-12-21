import { expect, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class PharmacyBillingPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.page.getByRole('button', { name: /Add Pharmacy Bill/ }).click();
  }

  async searchPatient(uhid: string): Promise<void> {
    await this.page.getByRole('textbox').nth(1).fill(uhid);
    await this.page.getByRole('button', { name: /Search/ }).click();
    await expect(this.page.getByText(uhid, { exact: true })).toBeVisible();
  }

  async addPendingOrdersAndPay(amount: number): Promise<void> {
    await this.page.getByRole('button', { name: /Pending Order/ }).click();
    await this.page.locator('.custom-checkbox.mb-0 > span').first().click();
    await this.page.getByRole('button', { name: /Add in Bill/ }).click();
    const formattedAmount = amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    await expect(this.page.getByRole('cell', { name: formattedAmount }).nth(4)).toBeVisible();
    await this.page.locator('#payment_amount0').fill(String(amount));

    const popupPromise = this.page.waitForEvent('popup');
    await this.page.getByRole('button', { name: /Save & Print/ }).click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
  }
}
