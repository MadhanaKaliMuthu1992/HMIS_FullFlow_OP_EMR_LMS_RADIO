import { test } from '../../src/fixtures/baseFixture';
import { emrWorkflowData } from '../../test-data/emr-workflow.data';
import { loginAsRole, registerPatientForWorkflow } from '../support/hmis-workflows';

test.setTimeout(180_000);

test('Pharmacy: bill a pending prescription', async ({
  loginPage,
  opRegistrationPage,
  emrPage,
  pharmacyBillingPage
}) => {
  const { uhid } = await registerPatientForWorkflow(loginPage, opRegistrationPage);
  await loginPage.logout();
  await loginAsRole(loginPage, 'doctor');

  await emrPage.goto();
  await emrPage.openPatient(uhid);
  await emrPage.addDiagnosis(emrWorkflowData.diagnosisSearch, emrWorkflowData.diagnosis);
  await emrPage.addPrescription(emrWorkflowData.prescriptions[0].product, 0, {
    frequency: emrWorkflowData.prescriptions[0].frequency,
    quantity: emrWorkflowData.prescriptions[0].quantity
  });
  await emrPage.submitAndApprove();
  await loginPage.logout();

  await loginAsRole(loginPage, 'pharmacy');
  await pharmacyBillingPage.open();
  await pharmacyBillingPage.searchPatient(uhid);
  await pharmacyBillingPage.addPendingOrdersAndPay(emrWorkflowData.pharmacyBillAmount);
});
