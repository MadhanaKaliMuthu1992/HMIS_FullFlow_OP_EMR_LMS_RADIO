import { test } from '../../src/fixtures/baseFixture';
import { emrWorkflowData } from '../../test-data/emr-workflow.data';
import { loginAsRole, registerPatientForWorkflow } from '../support/hmis-workflows';

test.setTimeout(180_000);

test('EMR Radiology: add a radiology order for a registered patient', async ({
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
  await emrPage.addRadiologyOrder(
    emrWorkflowData.radiologySearch,
    emrWorkflowData.radiologyOption
  );
  await emrPage.submitAndApprove();
});
