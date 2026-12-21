import { test } from '../../src/fixtures/baseFixture';
import { emrWorkflowData } from '../../test-data/emr-workflow.data';
import { loginAsRole, registerPatientForWorkflow } from '../support/hmis-workflows';

test.setTimeout(180_000);

test('EMR: add diagnosis, lab, prescription, and radiology orders to a registered patient', async ({
  loginPage,
  opRegistrationPage,
  emrPage
}) => {
  const { uhid } = await registerPatientForWorkflow(loginPage, opRegistrationPage);
  await loginPage.logout();
  await loginAsRole(loginPage, 'doctor');

  await emrPage.goto();
  await emrPage.openPatient(uhid);
  await emrPage.addDiagnosis(emrWorkflowData.diagnosisSearch, emrWorkflowData.diagnosis);
  await emrPage.addLabOrder(emrWorkflowData.labTest, emrWorkflowData.labLocation);
  await emrPage.addPrescription(emrWorkflowData.prescriptions[0].product, 0, {
    frequency: emrWorkflowData.prescriptions[0].frequency,
    quantity: emrWorkflowData.prescriptions[0].quantity
  });
  await emrPage.addRadiologyOrder(
    emrWorkflowData.radiologySearch,
    emrWorkflowData.radiologyOption
  );
  await emrPage.submitAndApprove();
});
