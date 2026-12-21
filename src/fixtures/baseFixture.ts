import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { OPRegistrationPage } from '../pages/registration/OPRegistrationPage';
import { EMRPage } from '../pages/emr/EMRPage';
import { OPBillingPage } from '../pages/billing/OPBillingPage';
import { PharmacyBillingPage } from '../pages/pharmacy/PharmacyBillingPage';
import { LabProcessingPage } from '../pages/lab/LabProcessingPage';
import { RadiologyProcessingPage } from '../pages/radiology/RadiologyProcessingPage';
import { env } from '../utils/env';

type Fixtures = {
  loginPage: LoginPage;
  opRegistrationPage: OPRegistrationPage;
  emrPage: EMRPage;
  opBillingPage: OPBillingPage;
  pharmacyBillingPage: PharmacyBillingPage;
  labProcessingPage: LabProcessingPage;
  radiologyProcessingPage: RadiologyProcessingPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
  opRegistrationPage: async ({ page }, use) => {
    const opPage = new OPRegistrationPage(page);
    await use(opPage);
  },
  emrPage: async ({ page }, use) => {
    await use(new EMRPage(page));
  },
  opBillingPage: async ({ page }, use) => {
    await use(new OPBillingPage(page));
  },
  pharmacyBillingPage: async ({ page }, use) => {
    await use(new PharmacyBillingPage(page));
  },
  labProcessingPage: async ({ page }, use) => {
    await use(new LabProcessingPage(page));
  },
  radiologyProcessingPage: async ({ page }, use) => {
    await use(new RadiologyProcessingPage(page));
  }
});

export { expect, env };
