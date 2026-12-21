import dotenv from 'dotenv';

dotenv.config();

export type HmisRole = 'registration' | 'doctor' | 'billing' | 'pharmacy' | 'lab' | 'radiology';

export type HmisRoleSettings = {
  username: string;
  password: string;
  departmentLabel: string;
  selectionValue: string;
  institutionSearch?: string;
  institutionOption?: string;
  worklistLink?: string;
  worklistSelection?: string;
};

const username = process.env.HMIS_USERNAME ?? '';
const password = process.env.HMIS_PASSWORD ?? '';

export const env = {
  baseUrl: process.env.BASE_URL ?? 'https://qahmis.digicure.ai',
  username,
  password,
  captcha: process.env.HMIS_CAPTCHA ?? '1234',
  environment: process.env.ENVIRONMENT ?? 'QA',
  roles: {
    registration: {
      username: process.env.HMIS_REGISTRATION_USERNAME || username,
      password: process.env.HMIS_REGISTRATION_PASSWORD || password,
      departmentLabel: process.env.HMIS_REGISTRATION_DEPARTMENT || 'General Medicine',
      selectionValue: process.env.HMIS_REGISTRATION_SELECTION || '3: Object'
    },
    doctor: {
      username: process.env.HMIS_DOCTOR_USERNAME || '',
      password: process.env.HMIS_DOCTOR_PASSWORD || '',
      departmentLabel: process.env.HMIS_DOCTOR_DEPARTMENT || 'General Medicine',
      selectionValue: process.env.HMIS_DOCTOR_SELECTION || '2: Object',
      institutionSearch: process.env.HMIS_DOCTOR_INSTITUTION_SEARCH || 'RELA',
      institutionOption: process.env.HMIS_DOCTOR_INSTITUTION_OPTION || 'RELA HOSPITAL'
    },
    billing: {
      username: process.env.HMIS_BILLING_USERNAME || process.env.HMIS_REGISTRATION_USERNAME || username,
      password: process.env.HMIS_BILLING_PASSWORD || process.env.HMIS_REGISTRATION_PASSWORD || password,
      departmentLabel: process.env.HMIS_BILLING_DEPARTMENT || 'General Medicine',
      selectionValue: process.env.HMIS_BILLING_SELECTION || '3: Object'
    },
    pharmacy: {
      username: process.env.HMIS_PHARMACY_USERNAME || '',
      password: process.env.HMIS_PHARMACY_PASSWORD || '',
      departmentLabel: process.env.HMIS_PHARMACY_DEPARTMENT || 'General Medicine',
      selectionValue: process.env.HMIS_PHARMACY_SELECTION || '1: Object',
      institutionSearch: process.env.HMIS_PHARMACY_INSTITUTION_SEARCH || 'RELA',
      institutionOption: process.env.HMIS_PHARMACY_INSTITUTION_OPTION || 'RELA HOSPITAL'
    },
    lab: {
      username: process.env.HMIS_LAB_USERNAME || '',
      password: process.env.HMIS_LAB_PASSWORD || '',
      departmentLabel: process.env.HMIS_LAB_DEPARTMENT || 'General Medicine',
      selectionValue: process.env.HMIS_LAB_SELECTION || '1: Object',
      worklistLink: process.env.HMIS_LAB_WORKLIST_LINK || 'Mr. RELA LAB / RELA HOSPITAL',
      worklistSelection: process.env.HMIS_LAB_WORKLIST_SELECTION || '1: Object'
    },
    radiology: {
      username: process.env.HMIS_RADIOLOGY_USERNAME || '',
      password: process.env.HMIS_RADIOLOGY_PASSWORD || '',
      departmentLabel: process.env.HMIS_RADIOLOGY_DEPARTMENT || 'General Medicine',
      selectionValue: process.env.HMIS_RADIOLOGY_SELECTION || '2: Object',
      worklistLink: process.env.HMIS_RADIOLOGY_WORKLIST_LINK || 'Mr. RELA RAD / RELA HOSPITAL',
      worklistSelection: process.env.HMIS_RADIOLOGY_WORKLIST_SELECTION || '4: Object'
    }
  } satisfies Record<HmisRole, HmisRoleSettings>
};

export function getRoleCredentials(role: HmisRole): { username: string; password: string } {
  const credentials = env.roles[role];
  if (!credentials.username || !credentials.password) {
    throw new Error(`Missing HMIS credentials for the "${role}" role. Configure its username and password in .env.`);
  }
  return credentials;
}

export function getRoleSettings(role: HmisRole): HmisRoleSettings {
  return env.roles[role];
}