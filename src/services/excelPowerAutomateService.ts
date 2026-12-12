import * as XLSX from 'xlsx';
import { environment, isPowerAutomateConfigured } from '@/config/environment';

export interface MultiStepEnquiryState {
  // Step 1: Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  // Step 2: Property Information
  propertyType: string;
  projectLocation: string;
  propertySize: string;
  bedrooms: string;
  possessionStatus: string;

  // Step 3: Budget Information
  estimatedBudget: string;

  // Step 4: Interior Design Requirements
  interiorRequirements: string[];
  preferredStyle: string;
  expectedStartDate: string;

  // Step 5: Additional Requirements
  additionalRequirements: string;
  preferredContactMethod: string;
  preferredContactTime: string;
}

export interface ExcelLeadRow {
  'Enquiry ID': string;
  'Submission Date': string;
  'First Name': string;
  'Last Name': string;
  'Email Address': string;
  'Phone Number': string;
  'Property Type': string;
  'Project Location': string;
  'Property Size': string;
  'Number of Bedrooms': string;
  'Possession Status': string;
  'Estimated Budget': string;
  'Interior Requirements': string;
  'Preferred Interior Style': string;
  'Expected Project Start Date': string;
  'Additional Requirements': string;
  'Preferred Contact Method': string;
  'Preferred Contact Time': string;
  'Enquiry Status': 'New';
}

export interface PowerAutomateExcelResult {
  verified: boolean;
  status: 'confirmed' | 'unconfigured' | 'error';
  enquiryId: string;
  submissionDate: string;
  row: ExcelLeadRow;
  message: string;
}

export function generateEnquiryId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ENQ-${y}${m}${d}-${rand}`;
}

export function formatIndianPhoneWithPrefix(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const tenDigits = digits.length > 10 ? digits.slice(-10) : digits;
  return `+91 ${tenDigits}`;
}

export function buildSingleExcelLeadRow(
  state: MultiStepEnquiryState,
  enquiryId = generateEnquiryId()
): ExcelLeadRow {
  const submissionDate = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return {
    'Enquiry ID': enquiryId,
    'Submission Date': submissionDate,
    'First Name': state.firstName.trim(),
    'Last Name': state.lastName.trim() || '—',
    'Email Address': state.email.trim(),
    'Phone Number': formatIndianPhoneWithPrefix(state.phone),
    'Property Type': state.propertyType,
    'Project Location': state.projectLocation.trim(),
    'Property Size': state.propertySize.trim(),
    'Number of Bedrooms': state.bedrooms,
    'Possession Status': state.possessionStatus,
    'Estimated Budget': state.estimatedBudget,
    'Interior Requirements': state.interiorRequirements.join(', '),
    'Preferred Interior Style': state.preferredStyle,
    'Expected Project Start Date': state.expectedStartDate,
    'Additional Requirements': state.additionalRequirements.trim() || '—',
    'Preferred Contact Method': state.preferredContactMethod,
    'Preferred Contact Time': state.preferredContactTime || 'Flexible',
    'Enquiry Status': 'New',
  };
}

/**
 * Sends ONE complete 19-column enquiry payload to the Microsoft Power Automate HTTP trigger
 * (or serverless proxy endpoint) which inserts exactly one row into Excel Online.
 */
export async function submitMultiStepEnquiryToExcel(
  state: MultiStepEnquiryState
): Promise<PowerAutomateExcelResult> {
  const row = buildSingleExcelLeadRow(state);
  const enquiryId = row['Enquiry ID'];
  const submissionDate = row['Submission Date'];

  if (!isPowerAutomateConfigured()) {
    return {
      verified: false,
      status: 'unconfigured',
      enquiryId,
      submissionDate,
      row,
      message:
        'Microsoft Power Automate endpoint (VITE_POWER_AUTOMATE_URL) is not configured in .env yet. Your entered data is preserved — add the endpoint to send rows to Excel Online, or download the 19-column .xlsx file below.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 18000);

  try {
    const response = await fetch(environment.powerAutomateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        enquiryId: row['Enquiry ID'],
        submissionDate: row['Submission Date'],
        firstName: row['First Name'],
        lastName: row['Last Name'],
        emailAddress: row['Email Address'],
        phoneNumber: row['Phone Number'],
        propertyType: row['Property Type'],
        projectLocation: row['Project Location'],
        propertySize: row['Property Size'],
        numberOfBedrooms: row['Number of Bedrooms'],
        possessionStatus: row['Possession Status'],
        estimatedBudget: row['Estimated Budget'],
        interiorRequirements: row['Interior Requirements'],
        preferredInteriorStyle: row['Preferred Interior Style'],
        expectedProjectStartDate: row['Expected Project Start Date'],
        additionalRequirements: row['Additional Requirements'],
        preferredContactMethod: row['Preferred Contact Method'],
        preferredContactTime: row['Preferred Contact Time'],
        enquiryStatus: row['Enquiry Status'],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        verified: false,
        status: 'error',
        enquiryId,
        submissionDate,
        row,
        message: `Power Automate endpoint returned HTTP ${response.status}. Please check your flow status and try again.`,
      };
    }

    return {
      verified: true,
      status: 'confirmed',
      enquiryId,
      submissionDate,
      row,
      message:
        'Thank You! Your Interior Design Enquiry Has Been Submitted Successfully. Our Design Team Will Contact You Soon.',
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        verified: false,
        status: 'error',
        enquiryId,
        submissionDate,
        row,
        message: 'Excel submission timed out. Your details are preserved — please retry.',
      };
    }
    return {
      verified: false,
      status: 'error',
      enquiryId,
      submissionDate,
      row,
      message:
        'Unable to reach the Power Automate Excel endpoint (network or CORS issue). Your entered details have been preserved.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function downloadSingleEnquiryExcelRow(row: ExcelLeadRow): void {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet([row]);
  const keys = Object.keys(row) as (keyof ExcelLeadRow)[];
  ws['!cols'] = keys.map((k) => ({
    wch: Math.min(Math.max(String(row[k]).length + 4, String(k).length + 3, 14), 48),
  }));
  XLSX.utils.book_append_sheet(wb, ws, 'Interior_Design_Enquiries');
  XLSX.writeFile(wb, `${row['Enquiry ID']}.xlsx`);
}
