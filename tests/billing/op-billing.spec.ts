import { test } from '../../src/fixtures/baseFixture';
import { loginAsRole } from '../support/hmis-workflows';

test.setTimeout(180_000);

test('OP Billing: bill pending orders for an existing patient', async ({
  loginPage,
  opBillingPage
}) => {
  const uhid = process.env.HMIS_WORKFLOW_UHID?.trim();
  if (!uhid) {
    throw new Error('Set HMIS_WORKFLOW_UHID in .env to run OP Billing directly.');
  }
  await loginAsRole(loginPage, 'billing');
  await opBillingPage.open();
  await opBillingPage.openPatientBill(uhid);
  await opBillingPage.addPendingOrdersAndPay();
});
