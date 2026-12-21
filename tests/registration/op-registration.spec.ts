import { test, expect } from '../../src/fixtures/baseFixture';
import { registerPatientForWorkflow } from '../support/hmis-workflows';

test.describe('GHMIS - OP Registration', () => {
  test.setTimeout(120_000);

  test('Create an OP registration', async ({ loginPage, opRegistrationPage }) => {
    const registration = await registerPatientForWorkflow(loginPage, opRegistrationPage);
    expect(registration.uhid).toMatch(/^\d{12}$/);
  });
});
