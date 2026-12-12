import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isGoogleScriptConfigured } from '@/config/environment';
import {
  GoogleSheetsSubmissionResult,
  submitEnquiryToGoogleSheets,
} from '@/services/googleSheetsService';
import { FormInput } from '@/components/forms/FormInput';
import { FormSelect } from '@/components/forms/FormSelect';

export const PROJECT_TYPES = [
  'Floor Plans',
  'Furniture Layouts',
  '3D Visualisations',
  'Production Drawings',
  'False Ceiling Designs',
  'Full Home Interiors',
  'Commercial Interiors',
  'Other',
] as const;

export const BUDGET_RANGES = [
  'Below ₹5 Lakhs',
  '₹5–10 Lakhs',
  '₹10–20 Lakhs',
  '₹20–30 Lakhs',
  '₹30–50 Lakhs',
  'Above ₹50 Lakhs',
] as const;

export const EXPECTED_TIMELINES = [
  'Immediately',
  'Within 1 Month',
  'Within 3 Months',
  'Within 6 Months',
  'Not Yet Decided',
] as const;

interface EnquiryFormValues {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  projectType: string;
  budgetRange: string;
  expectedTimeline: string;
  message: string;
  privacyConsent: boolean;
  /** Honeypot trap for bots */
  websiteUrl: string;
}

const INDIAN_PHONE_REGEX = /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhoneForCheck(raw: string): string {
  return raw.replace(/[\s()-]/g, '');
}

interface EnquiryFormProps {
  leadSource?: string;
  defaultProjectType?: string;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  leadSource = 'Website Enquiry Form',
  defaultProjectType = '',
}) => {
  const {
    showToast,
    trackEvent,
    progressiveDraft,
    resetProgressiveDraft,
    setProgressiveConfirmedLead,
  } = useApp();
  const inFlightRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<GoogleSheetsSubmissionResult | null>(null);

  const configured = isGoogleScriptConfigured();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    defaultValues: {
      fullName: progressiveDraft.fullName || '',
      email: progressiveDraft.email || '',
      phone: progressiveDraft.phone || '',
      location: progressiveDraft.location || '',
      projectType: progressiveDraft.projectType || defaultProjectType,
      budgetRange: progressiveDraft.budgetRange || '',
      expectedTimeline: progressiveDraft.expectedTimeline || '',
      message: progressiveDraft.message || '',
      privacyConsent: progressiveDraft.privacyConsent || false,
      websiteUrl: '',
    },
  });

  const onSubmit = async (data: EnquiryFormValues) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setSubmitting(true);
    setSubmissionResult(null);

    try {
      const result = await submitEnquiryToGoogleSheets({
        ...data,
        leadSource,
      });

      setSubmissionResult(result);

      if (result.verified) {
        setProgressiveConfirmedLead({
          leadId: result.leadId || 'verified',
          submissionDate: result.submissionDate,
        });
        resetProgressiveDraft();
        trackEvent({
          eventType: 'form_submitted',
          pageName: 'Enquiry Form',
          pagePath: window.location.pathname,
          title: `Verified Google Sheets enquiry (${result.leadId})`,
          details: `${data.projectType} · ${data.location} · ${data.budgetRange}`,
          metadata: { leadId: result.leadId || 'verified' },
        });
        showToast(
          'Enquiry Saved to Studio Sheet',
          `Confirmed reference ${result.leadId}. Our design team will contact you shortly.`,
          'success'
        );
        reset({
          fullName: '',
          email: '',
          phone: '',
          location: '',
          projectType: defaultProjectType,
          budgetRange: '',
          expectedTimeline: '',
          message: '',
          privacyConsent: false,
          websiteUrl: '',
        });
      } else if (result.status === 'unconfigured') {
        showToast(
          'Google Sheets Setup Required',
          'Add VITE_GOOGLE_SCRIPT_URL in .env to enable live spreadsheet storage.',
          'warning'
        );
      } else if (result.status === 'duplicate') {
        showToast('Duplicate Submission Prevented', result.message, 'warning');
      } else {
        showToast('Submission Not Confirmed', result.message, 'error');
      }
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl border border-[#EAE2D6] bg-white p-6 sm:p-8 shadow-card space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F4EFE6] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            <Sparkles className="w-3.5 h-3.5" />
            Studio Enquiry
          </span>
          <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1D1B]">
            Request an Interior Design Consultation
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#4A453F]">
            Share your project scope and timeline. Verified enquiries are stored directly in our studio sheet.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium border ${
            configured
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              configured ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          {configured ? 'Google Sheets Connected' : 'Endpoint Not Configured'}
        </span>
      </div>

      {/* Verified Confirmation Banner */}
      {submissionResult?.verified && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Enquiry Confirmed · Lead ID: <span className="font-mono">{submissionResult.leadId}</span>
            </p>
            <p className="mt-0.5 text-emerald-800/90">
              {submissionResult.message}
              {submissionResult.submissionDate && (
                <> (Recorded: {submissionResult.submissionDate})</>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Honest Error / Unverified / Unconfigured Banner (Form values preserved) */}
      {submissionResult && !submissionResult.verified && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              {submissionResult.status === 'unconfigured'
                ? 'Google Sheets Webhook Not Configured'
                : submissionResult.status === 'duplicate'
                  ? 'Duplicate Submission Blocked'
                  : 'Storage Could Not Be Verified'}
            </p>
            <p className="mt-0.5 text-rose-800/90">{submissionResult.message}</p>
          </div>
        </div>
      )}

      {/* Honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="enq-website-url">Leave this field blank</label>
        <input
          id="enq-website-url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('websiteUrl')}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput
          id="enq-full-name"
          label="Full Name"
          placeholder="e.g., Anirudh Deshpande"
          required
          disabled={submitting}
          error={errors.fullName?.message}
          registration={register('fullName', {
            required: 'Full name is required',
            minLength: { value: 2, message: 'Enter at least 2 characters' },
          })}
        />

        <FormInput
          id="enq-email"
          label="Email Address"
          type="email"
          placeholder="name@example.com"
          required
          disabled={submitting}
          error={errors.email?.message}
          registration={register('email', {
            required: 'Email address is required',
            pattern: {
              value: EMAIL_REGEX,
              message: 'Enter a valid email address',
            },
          })}
        />

        <FormInput
          id="enq-phone"
          label="Phone Number"
          type="tel"
          placeholder="+91 98490 24680"
          required
          disabled={submitting}
          error={errors.phone?.message}
          registration={register('phone', {
            required: 'Phone number is required',
            validate: (val) =>
              INDIAN_PHONE_REGEX.test(normalizePhoneForCheck(val)) ||
              'Enter a valid 10-digit Indian mobile number (with optional +91)',
          })}
        />

        <FormInput
          id="enq-location"
          label="Location"
          placeholder="e.g., Jubilee Hills, Hyderabad"
          required
          disabled={submitting}
          error={errors.location?.message}
          registration={register('location', {
            required: 'City or locality is required',
            minLength: { value: 2, message: 'Enter a valid location' },
          })}
        />

        <FormSelect
          id="enq-project-type"
          label="Project Type"
          options={PROJECT_TYPES}
          placeholder="Select project type"
          required
          disabled={submitting}
          error={errors.projectType?.message}
          registration={register('projectType', {
            required: 'Please select a project type',
          })}
        />

        <FormSelect
          id="enq-budget"
          label="Budget Range"
          options={BUDGET_RANGES}
          placeholder="Select budget range"
          required
          disabled={submitting}
          error={errors.budgetRange?.message}
          registration={register('budgetRange', {
            required: 'Please select an approximate budget range',
          })}
        />

        <div className="sm:col-span-2">
          <FormSelect
            id="enq-timeline"
            label="Expected Timeline"
            options={EXPECTED_TIMELINES}
            placeholder="When do you plan to start?"
            required
            disabled={submitting}
            error={errors.expectedTimeline?.message}
            registration={register('expectedTimeline', {
              required: 'Please choose your expected timeline',
            })}
          />
        </div>
      </div>

      <FormInput
        id="enq-message"
        label="Message (Optional)"
        type="textarea"
        rows={3}
        placeholder="Share your carpet area (sq.ft), floor plan details, or preferred interior aesthetic..."
        disabled={submitting}
        error={errors.message?.message}
        registration={register('message', {
          maxLength: { value: 1500, message: 'Message cannot exceed 1500 characters' },
        })}
      />

      {/* Privacy Policy Consent */}
      <div>
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#4A453F]">
          <input
            type="checkbox"
            disabled={submitting}
            {...register('privacyConsent', {
              required: 'You must agree to our privacy notice before submitting',
            })}
            className="mt-0.5 rounded border-[#D9CEBD] text-[#9A7B4F] focus:ring-[#9A7B4F]"
          />
          <span>
            I agree to the studio storing my contact and project details solely to respond to this interior design enquiry.{' '}
            <span className="text-[#9A7B4F] font-semibold">*</span>
          </span>
        </label>
        {errors.privacyConsent && (
          <p className="mt-1 text-xs text-rose-600">{errors.privacyConsent.message}</p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#9C8E7D]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#9A7B4F]" />
          Protected by spam validation & verified sheet storage.
        </span>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving to Google Sheets...
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              Submit Enquiry
            </>
          )}
        </button>
      </div>
    </form>
  );
};
