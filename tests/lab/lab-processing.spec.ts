import { test } from '../../src/fixtures/baseFixture';
import { emrWorkflowData } from '../../test-data/emr-workflow.data';
import { loginAsRole, registerPatientForWorkflow } from '../support/hmis-workflows';

test.setTimeout(240_000);

test('LIS: accept and process a lab order', async ({
  loginPage,
  opRegistrationPage,
  emrPage,
  labProcessingPage
}) => {
  const { uhid } = await registerPatientForWorkflow(loginPage, opRegistrationPage);
  await loginPage.logout();
  await loginAsRole(loginPage, 'doctor');

  await emrPage.goto();
  await emrPage.openPatient(uhid);
  await emrPage.addDiagnosis(emrWorkflowData.diagnosisSearch, emrWorkflowData.diagnosis);
  await emrPage.addLabOrder(emrWorkflowData.labTest, emrWorkflowData.labLocation);
  await emrPage.submitAndApprove();
  await loginPage.logout();

  await loginAsRole(loginPage, 'lab');
  await labProcessingPage.openPatientOrder(uhid);
  await labProcessingPage.acceptSample();
  await labProcessingPage.approveResult(emrWorkflowData.labResult);
});
