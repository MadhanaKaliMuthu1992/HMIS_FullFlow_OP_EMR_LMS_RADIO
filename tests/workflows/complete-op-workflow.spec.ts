import * as allure from 'allure-js-commons';
import { test } from '../../src/fixtures/baseFixture';
import { emrWorkflowData } from '../../test-data/emr-workflow.data';
import { loginAsRole, registerPatientForWorkflow } from '../support/hmis-workflows';

test.setTimeout(300_000);

test('OP Registration', async ({
  page,
  loginPage,
  opRegistrationPage,
  emrPage,
  opBillingPage,
  labProcessingPage,
  radiologyProcessingPage
}) => {
  await allure.parentSuite('HMIS');
  await allure.suite('Outpatient Workflow');
  await allure.subSuite('Registration to Diagnostics');
  await allure.epic('Outpatient Care');
  await allure.feature('End-to-End OP Workflow');
  await allure.story('Registration, EMR, billing, lab, and radiology');
  await allure.severity('critical');
  await allure.owner('HMIS QA Automation');
  await allure.tags('OP', 'end-to-end', 'workflow');
  await allure.description(
    'Validates the outpatient journey across registration, EMR, billing, lab processing, and radiology processing. ' +
      'Patient identifiers and credentials are intentionally excluded from report metadata.'
  );
  await allure.precondition(
    'The QA environment is available and the required role credentials are configured locally.'
  );
  await allure.expectedResult(
    'All workflow phases complete successfully and the ordered lab and radiology work is processed.'
  );

  const existingUhid = process.env.HMIS_WORKFLOW_UHID?.trim();

  const uhid = await test.step('Create OP Registration', async () => {
    if (existingUhid) {
      return existingUhid;
    }
    const registration = await registerPatientForWorkflow(loginPage, opRegistrationPage);
    await loginPage.logout();
    return registration.uhid;
  });

  await test.step('EMR', async () => {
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
    await loginPage.logout();
  });

  await test.step('OP Billing', async () => {
    await loginAsRole(loginPage, 'billing');
    await opBillingPage.open();
    await opBillingPage.openPatientBill(uhid);
    await opBillingPage.addPendingOrdersAndPay();
    await loginPage.logout();
  });

  await test.step('Lab Processing', async () => {
    await loginAsRole(loginPage, 'lab');
    await labProcessingPage.openPatientOrder(uhid);
    await labProcessingPage.acceptSample();
    await labProcessingPage.approveResult(emrWorkflowData.labResult);
    await page.waitForTimeout(5_000);
    await loginPage.logout();
  });

  await test.step('Radiology Processing', async () => {
    await loginAsRole(loginPage, 'radiology');
    await radiologyProcessingPage.openPatientOrder(uhid);
    await radiologyProcessingPage.acceptOrder();
    await radiologyProcessingPage.approveResult(emrWorkflowData.radiologyResult);
    await loginPage.logout();
  });
});
