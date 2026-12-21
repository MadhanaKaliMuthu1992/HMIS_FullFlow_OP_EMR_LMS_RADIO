# HMIS Playwright TypeScript Automation Framework

Scalable Playwright + TypeScript + Page Object Model framework for HMIS UI automation.

## 1. Prerequisites

Install Node.js LTS.

Check:

```cmd
node -v
npm -v
```

## 2. Install

Open CMD inside this project:

```cmd
npm install
npx playwright install chromium
```

## 3. Environment

Copy:

```text
.env.example
```

to:

```text
.env
```

Update:

```text
BASE_URL=https://qahmis.digicure.ai
HMIS_CAPTCHA=1234
HMIS_REGISTRATION_USERNAME=...
HMIS_REGISTRATION_PASSWORD=...
HMIS_DOCTOR_USERNAME=...
HMIS_DOCTOR_PASSWORD=...
HMIS_PHARMACY_USERNAME=...
HMIS_PHARMACY_PASSWORD=...
HMIS_LAB_USERNAME=...
HMIS_LAB_PASSWORD=...
HMIS_RADIOLOGY_USERNAME=...
HMIS_RADIOLOGY_PASSWORD=...
```

Never commit `.env`.

Registration and billing can share the same account; set `HMIS_BILLING_USERNAME` and
`HMIS_BILLING_PASSWORD` only when billing requires a separate account. Role departments can
be overridden with the matching `HMIS_<ROLE>_DEPARTMENT` variables. Keep real credentials in
`.env`, not in `.env.example`.

The EMR, lab, radiology, and complete workflow tests create a new OP registration for each run,
unless `HMIS_WORKFLOW_UHID` is set for the complete workflow to resume an already registered QA
patient. They submit clinical orders; the processing tests also enter lab/radiology results. The
complete workflow includes OP billing and pharmacy billing. Run these only against an authorized
QA environment.

## 4. Run individual flows

```cmd
npm run test:registration
npm run test:emr
npm run test:lab
npm run test:radiology
npm run test:billing
npm run test:pharmacy
npm run test:lab-processing
npm run test:radiology-processing
npm run test:workflow
```

`test:emr`, `test:lab`, and `test:radiology` create a patient and execute their respective
clinical order flow. The billing tests set up the needed order before billing. The processing
tests handle lab/radiology acceptance and result entry. `test:workflow` chains registration, EMR
orders, lab/radiology processing, OP billing, and pharmacy billing.

## 5. Run headed

```cmd
npm run test:headed
```

Headed Chromium opens maximized and uses the available window size.

## 6. Debug

```cmd
npm run test:debug
```

## 7. UI mode

```cmd
npm run test:ui
```

## 8. TypeScript validation

```cmd
npm run typecheck
```

## 9. Allure report

```cmd
npm run test:workflow
npm run open:allure
```

The workflow report includes named registration, EMR, OP Billing, lab processing, and radiology
processing steps. Allure provides a color-coded overview, status and duration graphs, suites,
behaviors, packages, categories, environment and executor metadata, and history trends across
repeated runs of the same scope. Failure screenshots, videos, and traces are retained according to
the Playwright settings above. The report is generated automatically under `reports/allure`; prior
history is carried forward when the same scope is run again. The first run establishes the
baseline, and later runs add trend points. Run `npm test` instead of `npm run test:workflow` to
include every test suite. Use `npm run report:allure` to regenerate the report from existing
results and `npm run open:allure` to view it.

The standard Allure Overview does not display nested test steps. A companion dashboard is generated
at `reports/allure-overview.html` after each run; it shows the workflow phases, their statuses and
durations, run totals, and recent trends, with a link to the full Allure report. Open that file in a
browser, or regenerate it alone with `npm run report:allure:overview`.

The complete OP workflow is presented as one end-to-end test case named `OP Registration`. Its
registration action, EMR, OP Billing, Lab Processing, and Radiology Processing phases appear as
named steps. The test also includes Allure epic/feature/story, severity, owner, precondition, and
expected-result metadata. The trend widget needs at least two runs of the same scope; it is
expected to be empty after the first run. Failure categories are populated only when a test failure
matches a configured category, so a passing run can correctly show zero categories.

## Framework architecture

```text
tests
  ↓
fixtures
  ↓
page objects
  ↓
reusable components
  ↓
application

Optional:
API → Test data
DB  → Validation
Excel → Test data
```

## Modules prepared

- Registration
- Appointment
- EMR
- Billing
- Pharmacy
- Inventory
- LIMS
- Reports
- IP Management
- Insurance
- Telemedicine
- Administration

The module folders are ready for future page objects and specs.

## Recommended development rules

1. Keep locators in page objects.
2. Keep test data outside test specs.
3. Keep common controls in `src/components`.
4. Keep API and DB helpers in `src/utils`.
5. Do not hard-code passwords in source code.
6. Add a meaningful assertion for every business flow.
7. Prefer stable IDs, roles, labels, and test IDs over long XPath.
8. Keep tests independent and repeatable.

## CAPTCHA

The supplied test uses `1234`. This is retained because the QA application/test flow may use a test CAPTCHA. Do not bypass or defeat a real CAPTCHA/security control.
