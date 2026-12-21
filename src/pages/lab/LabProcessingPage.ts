import { expect, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class LabProcessingPage extends BasePage {
  private selectedPatientRow?: ReturnType<Page['getByRole']>;

  constructor(page: Page) {
    super(page);
  }

  async openPatientOrder(uhid: string): Promise<void> {
    const patientRow = this.page.getByRole('row').filter({ hasText: uhid }).first();
    await expect(patientRow).toBeVisible({ timeout: 30_000 });
    this.selectedPatientRow = patientRow;
    await patientRow.click();
  }

  async acceptSample(): Promise<void> {
    if (!this.selectedPatientRow) {
      throw new Error('Open a patient order before accepting its sample.');
    }
    await this.selectedPatientRow.getByTitle('Sample Acceptance').click();
    await expect(this.page.getByText(/Sample Accepted Successfully/)).toBeVisible();
  }

  async approveResult(result: string): Promise<void> {
    if (!this.selectedPatientRow) {
      throw new Error('Open a patient order before approving its result.');
    }
    await this.selectedPatientRow.getByTitle('Order Process').click();
    const resultInput = this.page.getByRole('textbox');
    await resultInput.fill(result);
    await this.page.getByRole('button', { name: /Approve/ }).click();
    const confirmation = this.page.getByRole('button', { name: 'OK', exact: true });
    if (await confirmation.isVisible()) {
      await confirmation.click();
    }
  }
}
