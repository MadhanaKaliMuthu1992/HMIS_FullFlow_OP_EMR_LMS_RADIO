import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface PatientData {
  title: string;
  firstName: string;
  age: number | string;
  mobile: string;
  department: string;
  departmentOption?: string;
  doctor: string;
  scheme: string;
  schemeOptionTitle?: string;
  schemeNumber?: string;
}

export class OPRegistrationPage extends BasePage {
  readonly titleInput: Locator;
  readonly firstName: Locator;
  readonly age: Locator;
  readonly mobile: Locator;
  readonly departmentInput: Locator;
  readonly doctorInput: Locator;
  readonly patientSchemeInput: Locator;
  readonly patientSchemeNumber: Locator;
  readonly registrationPaymentAmount: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.titleInput = page.getByRole('textbox', { name: 'Salutation *' });
    this.firstName = page.getByRole('textbox', { name: 'Name*' });
    this.age = page.getByRole('spinbutton', { name: 'Age*' });
    this.mobile = page.getByRole('textbox', { name: 'Mobile Number*' });
    this.departmentInput = page.getByRole('textbox', { name: 'Department *' });
    this.doctorInput = page.getByRole('textbox', { name: 'Doctor *' });
    this.patientSchemeInput = page.getByRole('textbox', { name: 'Scheme Name *' });
    this.patientSchemeNumber = page.locator('#patient_scheme_no');
    this.registrationPaymentAmount = page.locator('#reg_bill_payment_amount0');
    this.saveButton = page.locator(
      "(//button[contains(@class,'btn btn-save') and contains(.,'Save')])[1]"
    );
  }

  async selectTitle(title: string): Promise<void> {
    await this.waitForLoader();
    await this.titleInput.click();
    await this.titleInput.click();
    await this.titleInput.fill(title.replace(/\.$/, ''));
    const option = this.page.getByRole('button', { name: title, exact: true });
    await option.waitFor({ state: 'visible', timeout: 10_000 });
    await option.click();
  }

  async enterPatientDetails(data: Pick<PatientData, 'firstName' | 'age' | 'mobile'>): Promise<void> {
    await this.firstName.fill(data.firstName);
    await this.age.fill(String(data.age));
    await this.mobile.fill(data.mobile);
  }

  async selectDepartment(department: string, optionText?: string): Promise<void> {
    await this.waitForLoader();
    await this.departmentInput.fill(department);
    const targetText = optionText ?? department;
    const option = this.page.getByRole('button', { name: targetText, exact: true });
    await option.waitFor({ state: 'visible', timeout: 10_000 });
    await option.click();
    await this.waitForLoader();
  }

  async selectDoctor(doctor: string): Promise<void> {
    await this.waitForLoader();
    await this.doctorInput.fill(doctor);
    const option = this.page.getByRole('button', { name: doctor, exact: true });
    await option.waitFor({ state: 'visible', timeout: 10_000 });
    await option.click();
    await this.waitForLoader();
  }

  async selectScheme(scheme: string, optionTitle?: string): Promise<void> {
    await this.waitForLoader();
    await this.patientSchemeInput.fill(scheme);
    const target = optionTitle ?? scheme;
    const option = this.page.getByRole('button', { name: new RegExp(`^${target}$`, 'i') });
    await option.waitFor({ state: 'visible', timeout: 10_000 });
    await option.click();
    await this.waitForLoader();
  }

  async enterSchemeNumber(number?: string): Promise<void> {
    if (!number) return;
    await this.waitForLoader();
    if (await this.patientSchemeNumber.isVisible()) {
      await this.patientSchemeNumber.fill(number);
    }
  }

  async payRegistrationFee(): Promise<void> {
    const paymentHint = this.page.locator('.charges-head.payment-head .charges-hint');
    await expect(paymentHint).toBeVisible();
    const hintText = await paymentHint.innerText();
    const amount = hintText.match(/must total\s*₹\s*([\d,]+)/i)?.[1];
    if (!amount) {
      throw new Error('Could not read the required registration payment amount.');
    }
    await this.registrationPaymentAmount.fill(amount.replace(/,/g, ''));
  }

  async save(): Promise<void> {
    await this.waitForLoader();
    await expect(this.saveButton).toBeEnabled({ timeout: 15_000 });
    const popupPromise = this.page.waitForEvent('popup');
    await this.saveButton.click();
    const receipt = await popupPromise;
    await receipt.waitForLoadState('domcontentloaded');
    await receipt.close();
    await this.page.bringToFront();
    await this.waitForLoader();
  }

  async createPatient(data: PatientData): Promise<void> {
    await this.waitForVisible(this.firstName, 30_000);
    await this.selectTitle(data.title);
    await this.enterPatientDetails(data);
    await this.selectDepartment(data.department, data.departmentOption);
    await this.selectDoctor(data.doctor);
    await this.selectScheme(data.scheme, data.schemeOptionTitle);
    await this.enterSchemeNumber(data.schemeNumber);
    await this.payRegistrationFee();
    await this.save();
  }

  async getUhid(): Promise<string> {
    let uhid = '';
    const lastUhidValue = this.page
      .getByText('Last UHID', { exact: true })
      .locator('xpath=following-sibling::*[1]');
    await expect
      .poll(
        async () => {
          if (await lastUhidValue.isVisible()) {
            uhid = (await lastUhidValue.textContent())?.match(/\b\d{12}\b/)?.[0] ?? '';
            if (uhid) {
              return uhid;
            }
          }
          const bodyText = await this.page.locator('body').innerText();
          const inputValues = await this.page.locator('input').evaluateAll((inputs) =>
            inputs.map((input) => (input as HTMLInputElement).value).join(' ')
          );
          uhid = `${bodyText} ${inputValues}`.match(/\b\d{12}\b/)?.[0] ?? '';
          return uhid;
        },
        { timeout: 20_000 }
      )
      .toMatch(/^\d{12}$/);
    return uhid;
  }
}