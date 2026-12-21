import { test } from '../../src/fixtures/baseFixture';
import { emrWorkflowData } from '../../test-data/emr-workflow.data';
import { loginAsRole, registerPatientForWorkflow } from '../support/hmis-workflows';

test.setTimeout(240_000);

test('Radiology: accept and process a radiology order', async ({
  loginPage,
  opRegistrationPage,
  emrPage,
  radiologyProcessingPage
}) => {
  const { uhid } = await registerPatientForWorkflow(loginPage, opRegistrationPage);
  await loginPage.logout();
  await loginAsRole(loginPage, 'doctor');

  await emrPage.goto();
  await emrPage.openPatient(uhid);
  await emrPage.addDiagnosis(emrWorkflowData.diagnosisSearch, emrWorkflowData.diagnosis);
  await emrPage.addRadiologyOrder(
    emrWorkflowData.radiologySearch,
    emrWorkflowData.radiologyOption
  );
  await emrPage.submitAndApprove();
  await loginPage.logout();

  await loginAsRole(loginPage, 'radiology');
  await radiologyProcessingPage.openPatientOrder(uhid);
  await radiologyProcessingPage.acceptOrder();
  await radiologyProcessingPage.approveResult(emrWorkflowData.radiologyResult);
});
