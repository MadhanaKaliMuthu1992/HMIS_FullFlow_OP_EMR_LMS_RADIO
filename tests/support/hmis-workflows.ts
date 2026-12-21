import { LoginPage } from '../../src/pages/LoginPage';
import { OPRegistrationPage } from '../../src/pages/registration/OPRegistrationPage';
import { PatientData } from '../../src/pages/registration/OPRegistrationPage';
import { env, getRoleCredentials, getRoleSettings, HmisRole } from '../../src/utils/env';
import { RandomData } from '../../src/utils/RandomData';
import { patientData } from '../../test-data/op-registration.data';

export async function loginAsRole(loginPage: LoginPage, role: HmisRole): Promise<void> {
  const credentials = getRoleCredentials(role);
  const roleSettings = getRoleSettings(role);
  if (!(await loginPage.username.isVisible())) {
    await loginPage.goto();
  }
  await loginPage.login(
    credentials.username,
    credentials.password,
    env.captcha,
    {
      departmentLabel: roleSettings.departmentLabel,
      selectionValue: roleSettings.selectionValue,
      institutionSearch:
        roleSettings.institutionSearch,
      institutionOption:
        roleSettings.institutionOption
    }
  );
}

export async function registerPatientForWorkflow(
  loginPage: LoginPage,
  opRegistrationPage: OPRegistrationPage
): Promise<{ data: PatientData; uhid: string }> {
  await loginAsRole(loginPage, 'registration');
  const data: PatientData = {
    ...patientData,
    firstName: RandomData.firstName('Hmis'),
    mobile: RandomData.mobile()
  };
  await opRegistrationPage.createPatient(data);
  return { data, uhid: await opRegistrationPage.getUhid() };
}
