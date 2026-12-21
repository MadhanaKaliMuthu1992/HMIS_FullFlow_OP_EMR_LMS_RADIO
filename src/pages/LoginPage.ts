import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface LoginOptions {
  departmentLabel?: string;
  selectionValue?: string;
  institutionSearch?: string;
  institutionOption?: string;
}

export class LoginPage extends BasePage {
  readonly username: Locator;
  readonly password: Locator;
  readonly captcha: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.locator('input#username');
    this.password = page.locator('input#password');
    this.captcha = page.locator('input#captchaconfirm');
    this.signInButton = page.locator('button').filter({ hasText: /^\s*Sign In\s*$/ });
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/authentication/login', {
      waitUntil: 'domcontentloaded',
      timeout: 60_000
    });
    await this.waitForVisible(this.username, 30_000);
  }

  async login(
    username: string,
    password: string,
    captcha: string,
    options: LoginOptions = {}
  ): Promise<void> {
    await this.username.waitFor({ state: 'visible', timeout: 30_000 });
    await this.username.fill(username);
    await this.password.fill(password);

    await this.captcha.waitFor({ state: 'visible', timeout: 10_000 });
    await this.captcha.click();
    await this.captcha.fill(captcha);

    const institutionInput = this.page.getByRole('textbox', { name: 'Institution *' });
    const deptModalSelect = this.page.locator('[name="departId"]');
    const labModalSelect = this.page.locator('select[name="labId"]');
    const selectionModalAlreadyOpen =
      (await labModalSelect.isVisible()) || (await deptModalSelect.isVisible());

    if (!selectionModalAlreadyOpen) {
      await expect(this.signInButton).toBeVisible({ timeout: 30_000 });
      await expect(this.signInButton).toBeEnabled({ timeout: 30_000 });
      await this.signInButton.click({ timeout: 30_000 });
    }

    if (options.institutionSearch || options.institutionOption) {
      if (!options.institutionSearch || !options.institutionOption) {
        throw new Error('Both institution search text and institution option are required.');
      }
      await institutionInput.waitFor({ state: 'visible', timeout: 15_000 });
      await institutionInput.fill(options.institutionSearch);
      const institutionOption = this.page.getByRole('button', {
        name: options.institutionOption,
        exact: true
      });
      await institutionOption.click();
      await this.waitForLoader();
    }

    if (options.selectionValue) {
      const signedInIndicator = this.page.getByRole('button', { name: 'power_settings_new' });
      await expect.poll(
        async () =>
          (await labModalSelect.isVisible()) ||
          (await deptModalSelect.isVisible()) ||
          (await signedInIndicator.isVisible()),
        { timeout: 15_000, message: 'Waiting for role selection or signed-in state' }
      ).toBe(true);
      if (await labModalSelect.isVisible()) {
        const labOption = labModalSelect.locator(
          `option[value="${options.selectionValue}"]`
        );
        await expect(labOption).toHaveCount(1);
        await labModalSelect.selectOption(options.selectionValue);
        await expect(labModalSelect).toHaveValue(options.selectionValue);
        await this.page.getByRole('button', { name: 'Save' }).click();
        await this.waitForLoader();
      } else if (await deptModalSelect.isVisible()) {
        await deptModalSelect.selectOption(options.selectionValue);
        await this.page.getByRole('button', { name: 'Save' }).click();
        await this.waitForLoader();
      }
    } else if (options.departmentLabel && (await deptModalSelect.isVisible())) {
      const optionIndex = await deptModalSelect.locator('option').evaluateAll(
        (options, labelOrValue) =>
          options.findIndex(
            (option) =>
              option.textContent?.trim() === labelOrValue ||
              option.getAttribute('value') === labelOrValue
          ),
        options.departmentLabel
      );
      if (optionIndex < 0) {
        throw new Error(
          `Department option "${options.departmentLabel}" was not found in the login selector.`
        );
      }
      await deptModalSelect.selectOption({ index: optionIndex });
      await this.page.getByRole('button', { name: 'Save' }).click();
      await this.waitForLoader();
    }

    await this.waitForLoader();
    if (selectionModalAlreadyOpen && (await this.username.isVisible())) {
      await this.signInButton.click();
      await this.waitForLoader();
    }
  }

  async logout(): Promise<void> {
    const logoutButton = this.page
      .getByRole('button', { name: 'power_settings_new' })
      .or(this.page.getByTitle('Logout'))
      .first();
    await logoutButton.click();
    const confirmLogout = this.page.locator('button:visible').filter({ hasText: /\bYes\b/ });
    await expect
      .poll(
        async () => (await this.username.isVisible()) || (await confirmLogout.isVisible()),
        { timeout: 15_000, message: 'Waiting for logout confirmation or login page' }
      )
      .toBe(true);
    if (await confirmLogout.isVisible()) {
      await confirmLogout.click();
    }
    await this.username.waitFor({ state: 'visible', timeout: 30_000 });
  }
}
