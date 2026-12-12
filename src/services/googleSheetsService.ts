import { environment, isGoogleScriptConfigured } from '@/config/environment';

export interface EnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  projectType: string;
  budgetRange: string;
  expectedTimeline: string;
  message: string;
  privacyConsent: boolean;
  leadSource?: string;
  /** Honeypot field — must remain empty for legitimate human visitors */
  websiteUrl?: string;
}

export interface PhoneCallbackPayload {
  phone: string;
  projectType?: string;
  budgetRange?: string;
  message?: string;
  leadSource?: string;
  websiteUrl?: string;
}

export interface GoogleSheetsSubmissionResult {
  verified: boolean;
  status: 'confirmed' | 'unconfigured' | 'duplicate' | 'error';
  leadId?: string;
  submissionDate?: string;
  message: string;
}

export interface GooglePlaceReview {
  authorName: string;
  authorPhoto?: string;
  authorUri?: string;
  rating: number;
  text: string;
  relativeTime: string;
}

export interface GoogleReviewsResponse {
  configured: boolean;
  overallRating?: number;
  totalReviews?: number;
  reviews: GooglePlaceReview[];
}

async function postToAppsScript(bodyObj: Record<string, unknown>): Promise<GoogleSheetsSubmissionResult> {
  if (!isGoogleScriptConfigured()) {
    return {
      verified: false,
      status: 'unconfigured',
      message:
        'Google Sheets endpoint (VITE_GOOGLE_SCRIPT_URL) is not configured in .env yet. Please deploy the Google Apps Script Web App and add its URL to .env.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 18000);

  try {
    const response = await fetch(environment.googleScriptUrl, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(bodyObj),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        verified: false,
        status: 'error',
        message: `Google Apps Script returned HTTP ${response.status}. Verify Web App deployment permissions ("Anyone") and try again.`,
      };
    }

    const rawText = await response.text();
    let parsed: {
      success?: boolean;
      duplicate?: boolean;
      leadId?: string;
      submissionDate?: string;
      message?: string;
      error?: string;
    };

    try {
      parsed = JSON.parse(rawText);
    } catch {
      return {
        verified: false,
        status: 'error',
        message:
          'Received a non-JSON response from Google Apps Script. Storage could not be verified.',
      };
    }

    if (parsed.success === true && parsed.leadId) {
      return {
        verified: true,
        status: 'confirmed',
        leadId: parsed.leadId,
        submissionDate: parsed.submissionDate,
        message: parsed.message || 'Your details have been verified and saved to Google Sheets.',
      };
    }

    if (parsed.duplicate) {
      return {
        verified: false,
        status: 'duplicate',
        message:
          parsed.message ||
          'We already received your number recently. Our team will reach out shortly.',
      };
    }

    return {
      verified: false,
      status: 'error',
      message:
        parsed.error ||
        parsed.message ||
        'Google Sheets did not confirm row insertion. Please try again.',
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        verified: false,
        status: 'error',
        message: 'The request timed out. Please retry.',
      };
    }
    return {
      verified: false,
      status: 'error',
      message:
        'Unable to verify storage due to a network or browser CORS restriction. Please retry or contact us via WhatsApp.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function submitEnquiryToGoogleSheets(
  payload: EnquiryPayload
): Promise<GoogleSheetsSubmissionResult> {
  if (payload.websiteUrl && payload.websiteUrl.trim().length > 0) {
    return {
      verified: false,
      status: 'error',
      message: 'Submission rejected by automated spam check.',
    };
  }

  const sanitizedPhone = payload.phone.trim().replace(/^\+/, '');

  return postToAppsScript({
    mode: 'full',
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    phone: sanitizedPhone,
    location: payload.location.trim(),
    projectType: payload.projectType,
    budgetRange: payload.budgetRange,
    expectedTimeline: payload.expectedTimeline,
    message: payload.message.trim(),
    privacyConsent: payload.privacyConsent,
    leadSource: payload.leadSource || 'Website Enquiry Form',
    websiteUrl: payload.websiteUrl || '',
  });
}

/**
 * Frictionless Phone-Only Callback submission:
 * Captures ONLY the visitor's mobile number (+ optional explored context) so the backend/sales team can call them directly.
 * Includes an automatic compatibility fallback if the deployed Google Apps Script still expects full-enquiry required fields.
 */
export async function submitPhoneCallbackToGoogleSheets(
  payload: PhoneCallbackPayload
): Promise<GoogleSheetsSubmissionResult> {
  if (payload.websiteUrl && payload.websiteUrl.trim().length > 0) {
    return {
      verified: false,
      status: 'error',
      message: 'Submission rejected by automated spam check.',
    };
  }

  const digits = payload.phone.replace(/\D/g, '').slice(-10);
  const cleanPhone = digits;
  const projectType = payload.projectType || 'Callback Request';
  const budgetRange = payload.budgetRange || 'To Discuss';
  const message = payload.message || 'Instant phone callback requested from website.';
  const leadSource = payload.leadSource || 'Quick Phone Callback';

  const primaryResult = await postToAppsScript({
    mode: 'phone_only',
    phone: cleanPhone,
    projectType,
    budgetRange,
    message,
    leadSource,
    websiteUrl: payload.websiteUrl || '',
  });

  // Backward compatibility: if the currently deployed Apps Script URL hasn't been updated
  // to accept `mode: 'phone_only'` yet, it rejects with "Missing one or more required enquiry fields."
  // Retry once with structured callback placeholders so the phone lead still lands in Google Sheets.
  if (
    !primaryResult.verified &&
    primaryResult.status === 'error' &&
    /missing one or more required enquiry fields/i.test(primaryResult.message)
  ) {
    return postToAppsScript({
      mode: 'phone_only',
      fullName: `Callback Lead (${digits})`,
      email: `callback-${digits}@urbanspacing.in`,
      phone: cleanPhone,
      location: 'Hyderabad (To Confirm on Call)',
      projectType,
      budgetRange,
      expectedTimeline: 'Immediate Callback',
      message,
      privacyConsent: true,
      leadSource,
      websiteUrl: payload.websiteUrl || '',
    });
  }

  return primaryResult;
}

/**
 * Fetches verified 4★ and 5★ Google Reviews via the Apps Script Places proxy (?action=reviews).
 */
export async function fetchGoogleFourFiveStarReviews(): Promise<GoogleReviewsResponse> {
  if (!isGoogleScriptConfigured()) {
    return { configured: false, reviews: [] };
  }
  try {
    const separator = environment.googleScriptUrl.includes('?') ? '&' : '?';
    const res = await fetch(`${environment.googleScriptUrl}${separator}action=reviews`, {
      method: 'GET',
      mode: 'cors',
      redirect: 'follow',
    });
    if (!res.ok) return { configured: false, reviews: [] };
    const data = (await res.json()) as GoogleReviewsResponse;
    return {
      configured: Boolean(data.configured),
      overallRating: data.overallRating,
      totalReviews: data.totalReviews,
      reviews: Array.isArray(data.reviews) ? data.reviews.filter((r) => r.rating >= 4) : [],
    };
  } catch {
    return { configured: false, reviews: [] };
  }
}
