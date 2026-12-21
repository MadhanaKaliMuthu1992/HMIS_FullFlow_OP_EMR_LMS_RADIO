import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class RadiologyProcessingPage extends BasePage {
  private patientRow: Locator | undefined;

  constructor(page: Page) {
    super(page);
  }

  async openPatientOrder(uhid: string): Promise<void> {
    const patientUhid = this.page.getByText(uhid, { exact: true });
    await expect(patientUhid).toBeVisible({ timeout: 30_000 });
    this.patientRow = patientUhid.locator('xpath=ancestor::tr');
    await this.patientRow.click();
  }

  async acceptOrder(): Promise<void> {
    await this.getPatientRow().getByTitle('Order Acceptance').click();
    await expect(this.page.getByText(/Order Accepted Successfully/)).toBeVisible();
  }

  async approveResult(result: string): Promise<void> {
    await this.getPatientRow().getByTitle('Order Process').click();
    const resultInput = this.page.getByRole('textbox');
    await resultInput.fill(result);
    await this.page.getByRole('button', { name: /Approve/ }).click();
    const confirmation = this.page.getByRole('button', { name: 'OK', exact: true });
    if (await confirmation.isVisible()) {
      await confirmation.click();
    }
  }

  private getPatientRow(): Locator {
    if (!this.patientRow) {
      throw new Error('Open a patient radiology order before processing it.');
    }
    return this.patientRow;
  }
}
