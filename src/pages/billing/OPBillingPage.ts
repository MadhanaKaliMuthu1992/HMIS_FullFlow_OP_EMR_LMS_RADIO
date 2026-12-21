import { expect, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class OPBillingPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    const billingMenu = this.page
      .getByRole('link', { name: /Billing/ })
      .filter({ hasNotText: 'Master' });
    if (!(await billingMenu.isVisible())) {
      const sidebarToggle = this.page.locator('#sidemenu-collapse_id');
      await expect(sidebarToggle).toBeVisible();
      await sidebarToggle.click();
      await expect(billingMenu).toBeVisible();
    }
    await billingMenu.click();
    const opBillingLink = this.page.getByRole('link', { name: 'OP Billing' });
    await expect(opBillingLink).toBeVisible();
    await opBillingLink.click();
    await expect(this.page.locator('#data-grid-table')).toBeVisible();
  }

  async openPatientBill(uhid: string): Promise<void> {
    await this.page.getByRole('button', { name: /Add OP Bill/ }).click();
    const addBillingHeading = this.page.getByRole('heading', { name: 'Add OP Billing' });
    const selectedUhid = this.page.getByRole('textbox', { name: 'UHID/Temp UHID' });
    await expect(addBillingHeading).toBeVisible();
    await expect(selectedUhid).toBeVisible();
    if (await selectedUhid.isEnabled()) {
      await selectedUhid.fill(uhid);
      const searchButton = this.page
        .getByRole('tabpanel', { name: /Search/ })
        .getByRole('button', { name: /Search/ });
      if (await searchButton.isEnabled()) {
        await searchButton.click();
      }
      await expect(selectedUhid).toHaveValue(uhid);
    } else {
      await expect(selectedUhid).toHaveValue(uhid);
    }
    await expect(this.page.getByRole('button', { name: /Pending Order/ })).toBeVisible();
  }

  async addPendingOrdersAndPay(): Promise<void> {
    await this.page.getByRole('button', { name: /Pending Order/ }).click();
    const pendingDialog = this.page.getByRole('dialog').filter({
      has: this.page.getByRole('heading', { name: 'Pending Order List' })
    });
    await expect(pendingDialog).toBeVisible();
    const pendingOrderRows = pendingDialog.locator('table tbody tr');
    const orderCount = await pendingOrderRows.count();
    if (!orderCount) {
      throw new Error('Pending orders did not display any order checkboxes.');
    }
    const pendingServiceNames: string[] = [];
    for (let index = 0; index < orderCount; index++) {
      const serviceName = (
        await pendingOrderRows.nth(index).locator('td').nth(3).innerText()
      ).trim();
      if (!serviceName) {
        throw new Error(`Pending order row ${index + 1} has no service name.`);
      }
      pendingServiceNames.push(serviceName);
    }

    const selectAll = pendingDialog.locator('table thead input[type="checkbox"]');
    if ((await selectAll.count()) && !(await selectAll.isChecked())) {
      await selectAll.locator('xpath=following-sibling::span').click();
    }

    for (let index = 0; index < orderCount; index++) {
      const checkbox = pendingOrderRows.nth(index).getByRole('checkbox');
      await expect(checkbox).toBeVisible();
      if (!(await checkbox.isChecked())) {
        await checkbox.locator('xpath=following-sibling::span').click();
      }
      await expect(checkbox).toBeChecked();
    }
    await pendingDialog.getByRole('button', { name: /Add in Bill/ }).click();
    await expect(pendingDialog).toBeHidden();
    const billSummaryTable = this.page.getByRole('table').filter({
      has: this.page.getByRole('columnheader', { name: 'Service Name *' })
    });
    const billSummaryServiceFields = billSummaryTable
      .locator('tbody tr td:nth-child(2)')
      .getByRole('combobox');
    const getBilledServiceNames = () =>
      billSummaryServiceFields.evaluateAll((controls) =>
        controls.map((control) => {
          if (control instanceof HTMLSelectElement) {
            return control.selectedOptions[0]?.textContent?.trim() ?? '';
          }
          if (control instanceof HTMLInputElement) {
            return control.value.trim();
          }
          return control.textContent?.trim() ?? '';
        })
      );
    for (const serviceName of pendingServiceNames) {
      await expect
        .poll(async () => getBilledServiceNames(), {
          message: `Waiting for ${serviceName} in the bill summary`
        })
        .toContain(serviceName);
    }
    const patientAmountCell = this.page
      .getByRole('rowheader', { name: 'Payable Amount (₹)' })
      .locator('xpath=..')
      .getByRole('cell');
    await patientAmountCell.scrollIntoViewIfNeeded();
    await expect(patientAmountCell).toBeVisible();
    await expect
      .poll(
        async () => {
          const text = (await patientAmountCell.innerText()).trim();
          return Number(text.replace(/[^0-9.-]/g, ''));
        },
        { timeout: 15_000 }
      )
      .toBeGreaterThan(0);
    const patientAmountText = (await patientAmountCell.innerText()).trim();
    const patientAmount = Number(patientAmountText.replace(/[^0-9.-]/g, ''));
    if (!Number.isFinite(patientAmount) || patientAmount <= 0 || !Number.isInteger(patientAmount)) {
      throw new Error(`Invalid patient amount displayed: "${patientAmountText}".`);
    }

    const paymentAmount = String(patientAmount);
    const paymentInput = this.page.locator('#payment_amount0');
    await paymentInput.scrollIntoViewIfNeeded();
    await expect(paymentInput).toBeEnabled();
    await paymentInput.fill(paymentAmount);
    await expect(paymentInput).toHaveValue(paymentAmount);
    await this.saveAndPrint();
  }

  private async saveAndPrint(): Promise<void> {
    const saveButton = this.page.getByRole('button', { name: /Save & Print/ });
    await expect(saveButton).toBeEnabled();
    await saveButton.scrollIntoViewIfNeeded();
    const popupPromise = this.page.waitForEvent('popup');
    await saveButton.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    await popup.close();
    await this.page.bringToFront();
  }
}
