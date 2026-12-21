import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class EMRPage extends BasePage {
  readonly diagnosisTab: Locator;
  readonly labTab: Locator;
  readonly prescriptionsTab: Locator;
  readonly radiologyTab: Locator;
  readonly reviewNotesTab: Locator;
  readonly submitAndApproveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.diagnosisTab = page.getByRole('link', { name: 'Diagnosis *' });
    this.labTab = page.getByRole('link', { name: 'Lab' });
    this.prescriptionsTab = page.getByRole('link', { name: 'Prescriptions' });
    this.radiologyTab = page.getByRole('link', { name: 'Radiology' });
    this.reviewNotesTab = page.getByRole('link', { name: 'Review Notes' });
    this.submitAndApproveButton = page.getByRole('button', { name: /Submit and Approve/ });
  }

  async goto(): Promise<void> {
    const outPatientButton = this.page.getByRole('button', { name: /Out Patient/ });
    await expect(outPatientButton).toBeVisible({ timeout: 15_000 });
    await outPatientButton.click();
    await this.waitForLoader();
  }

  async openPatient(uhid: string): Promise<void> {
    const patientSearch = this.page.getByRole('textbox', { name: 'UHID / Mobile Number' });
    await patientSearch.fill(uhid);
    await this.page.getByRole('button', { name: /Search$/ }).click();

    const patient = this.page.getByRole('cell', { name: uhid, exact: true });
    await expect(patient).toBeVisible({ timeout: 30_000 });
    await patient.click();
    await expect(this.diagnosisTab).toBeVisible({ timeout: 30_000 });
  }

  async addDiagnosis(searchText: string, diagnosis: string): Promise<void> {
    await this.diagnosisTab.click();
    const diagnosisPanel = this.page.locator('#collapseOne_D3');
    const diagnosisSearch = diagnosisPanel.getByLabel('×No items found');
    if (await diagnosisSearch.isVisible()) {
      await diagnosisSearch.fill(searchText);
    }
    await this.page.getByText(diagnosis, { exact: true }).click();
  }

  async addLabOrder(testName: string, locationValue: string): Promise<void> {
    await this.labTab.click();
    const testInput = this.page.locator('#testName0');
    await testInput.fill(testName);
    await expect(testInput).toHaveValue(testName);
    const locationSelect = this.page.locator('select[formcontrolname="orderToLocation"]').first();
    await expect(locationSelect).toBeVisible();
    await locationSelect.selectOption('53');
    await expect(locationSelect.locator('option:checked')).toHaveText(locationValue);
    const saveAndNextButton = this.page.getByRole('button', { name: /Save and Next/ });
    await expect(saveAndNextButton).toBeEnabled();
    await saveAndNextButton.click();
    await this.waitForLoader();
  }

  async addPrescription(
    productName: string,
    rowIndex: number,
    options: { frequency?: string; dosage?: string; route?: string; quantity?: string } = {}
  ): Promise<void> {
    await this.prescriptionsTab.click();
    const prescriptionInput = this.page.locator('input[formcontrolname="drugName"]').nth(rowIndex);
    await expect(prescriptionInput).toBeVisible();
    const productCode = productName.split('|')[0].trim();
    const cardTitle = productName.split('|')[1]?.trim().replace(/mg tab$/i, '').trim() ?? productName;
    const favoriteCard = this.page.locator('.panel-fav').filter({
      has: this.page.locator(`.cus-txt-overflow[title="${cardTitle}"]`)
    });
    await expect(favoriteCard).toBeVisible({ timeout: 15_000 });
    await favoriteCard.click();
    await expect(prescriptionInput).toHaveAttribute('title', `${productCode} | ${cardTitle}`);
    if (options.frequency) {
      const frequency = this.page.locator(`#freq_${rowIndex}`);
      await expect(frequency).toBeEnabled();
      await frequency.selectOption({ label: options.frequency });
    }
    if (options.dosage) {
      await this.page.locator(`#dosage_${rowIndex}`).fill(options.dosage);
    }
    if (options.route) {
      await this.page.locator(`#route_${rowIndex}`).selectOption(options.route);
    }
    if (options.quantity) {
      await this.page.locator('input[formcontrolname="quantity"]').nth(rowIndex).fill(options.quantity);
    }
  }

  async addRadiologyOrder(searchText: string, optionValue: string): Promise<void> {
    await this.radiologyTab.click();
    await this.page.locator('#TAB043').click();
    const favoritesSearch = this.page.getByPlaceholder('Search with 3 Letters').first();
    await favoritesSearch.fill(searchText);
    const favoriteCard = this.page.locator('.panel-fav').filter({
      has: this.page.locator(`.cus-txt-overflow[title="${searchText}"]`)
    });
    await expect(favoriteCard).toBeVisible({ timeout: 15_000 });
    await favoriteCard.click();
    await this.waitForLoader();

    await expect.poll(
      async () => this.page.locator(`select option[value="${optionValue}"]`).count(),
      { timeout: 15_000, message: `Waiting for radiology option "${optionValue}"` }
    ).toBeGreaterThan(0);

    const selects = this.page.locator('select');
    let modality: Locator | undefined;
    let selectedValue = optionValue;
    for (let i = 0; i < await selects.count(); i++) {
      const select = selects.nth(i);
      if (await select.locator(`option[value="${optionValue}"]`).count()) {
        modality = select;
        break;
      }
      const matchingOption = select.locator('option').filter({ hasText: new RegExp(searchText, 'i') }).first();
      if (await matchingOption.count()) {
        modality = select;
        selectedValue = await matchingOption.getAttribute('value') ?? '';
        break;
      }
    }
    if (!modality) {
      throw new Error(`Radiology option "${optionValue}" or search result "${searchText}" was not found.`);
    }
    await expect(modality).toBeVisible({ timeout: 30_000 });
    await modality.selectOption(selectedValue);
  }

  async submitAndApprove(): Promise<void> {
    await this.reviewNotesTab.click();
    await expect(this.submitAndApproveButton).toBeEnabled();
    await this.submitAndApproveButton.click();
    await this.waitForLoader();
  }
}
