import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isGoogleScriptConfigured } from '@/config/environment';
import {
  GoogleSheetsSubmissionResult,
  submitEnquiryToGoogleSheets,
} from '@/services/googleSheetsService';
import { normalizePhoneForCheck } from '@/components/forms/EnquiryForm';

interface FormValues {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  propertyType: string;
  interestedService: string;
  budget: string;
  preferredDate: string;
  preferredTime: string;
  projectDescription: string;
  privacyConsent: boolean;
  websiteUrl: string;
}

interface ConsultationFormProps {
  defaultService?: string;
  defaultDescription?: string;
}

const INDIAN_PHONE_REGEX = /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ConsultationForm: React.FC<ConsultationFormProps> = ({
  defaultService = 'Floor Plans',
  defaultDescription = '',
}) => {
  const { services, submitConsultationLead, openWhatsAppModal, showToast } = useApp();

  const inFlightRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedSubmission, setConfirmedSubmission] = useState<{
    leadId: string;
    submissionDate?: string;
    data: FormValues;
  } | null>(null);
  const [sheetsError, setSheetsError] = useState<GoogleSheetsSubmissionResult | null>(null);

  const configured = isGoogleScriptConfigured();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      city: 'Hyderabad',
      propertyType: '3 BHK Apartment',
      interestedService: defaultService,
      budget: '₹10–20 Lakhs',
      preferredDate: '2026-12-18',
      preferredTime: '11:00 AM – 1:00 PM',
      projectDescription: defaultDescription,
      privacyConsent: false,
      websiteUrl: '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setSubmitting(true);
    setSheetsError(null);

    try {
      const result = await submitEnquiryToGoogleSheets({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        location: data.city,
        projectType: data.interestedService,
        budgetRange: data.budget,
        expectedTimeline: `${data.preferredDate} (${data.preferredTime})`,
        message: `[${data.propertyType}] ${data.projectDescription}`.trim(),
        privacyConsent: data.privacyConsent,
        leadSource: 'Book Consultation Form',
        websiteUrl: data.websiteUrl,
      });

      if (!result.verified || !result.leadId) {
        setSheetsError(result);
        showToast(
          result.status === 'unconfigured'
            ? 'Google Sheets Not Configured'
            : 'Submission Not Confirmed',
          result.message,
          result.status === 'unconfigured' || result.status === 'duplicate' ? 'warning' : 'error'
        );
        return;
      }

      // Sync to local state as well and confirm with real server-generated Lead ID
      submitConsultationLead({
        ...data,
        leadSource: 'Book Consultation Form',
      });

      setConfirmedSubmission({
        leadId: result.leadId,
        submissionDate: result.submissionDate,
        data,
      });
      showToast(
        'Consultation Booked & Saved',
        `Verified reference ${result.leadId} saved to studio sheet.`,
        'success'
      );
      reset();
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  if (confirmedSubmission) {
    const { leadId, submissionDate, data } = confirmedSubmission;
    return (
      <div className="rounded-3xl border border-[#D9CEBD] bg-white p-8 sm:p-10 shadow-luxury">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="mt-5 inline-block rounded-full bg-[#F4EFE6] px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#9A7B4F]">
            Consultation Confirmed
          </span>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#1F1D1B]">
            Thank You, {data.fullName}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4A453F]">
            Your private design consultation request has been verified and saved under reference{' '}
            <strong className="font-mono text-[#1F1D1B]">{leadId}</strong>
            {submissionDate ? ` (${submissionDate})` : ''}. Our principal architect desk will
            reach out within 2 business hours.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-[#EAE2D6] bg-[#FAF8F5] p-5 text-left text-xs">
            <div>
              <span className="text-[#9C8E7D]">Lead Reference</span>
              <p className="font-mono font-semibold text-[#1F1D1B] mt-0.5">{leadId}</p>
            </div>
            <div>
              <span className="text-[#9C8E7D]">Selected Service</span>
              <p className="font-semibold text-[#1F1D1B] mt-0.5">{data.interestedService}</p>
            </div>
            <div>
              <span className="text-[#9C8E7D]">Preferred Slot</span>
              <p className="font-semibold text-[#1F1D1B] mt-0.5">
                {data.preferredDate} · {data.preferredTime}
              </p>
            </div>
            <div>
              <span className="text-[#9C8E7D]">Estimated Budget</span>
              <p className="font-semibold text-[#1F1D1B] mt-0.5">{data.budget}</p>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                openWhatsAppModal({
                  pageTitle: 'Book a Consultation',
                  pagePath: '/book-consultation',
                  contextType: 'consultation',
                  contextName: data.interestedService,
                  customMessage: `Hello, I have submitted consultation request ${leadId} for ${data.interestedService} in ${data.city} (${data.budget}) and would like to discuss my floor plan.`,
                })
              }
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1EBE5D] transition"
            >
              <MessageCircle className="w-4 h-4" />
              Continue on WhatsApp
            </button>
          </div>

          <button
            type="button"
            onClick={() => setConfirmedSubmission(null)}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#9A7B4F] hover:underline"
          >
            Submit another inquiry
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl border border-[#EAE2D6] bg-white p-6 sm:p-10 shadow-luxury space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EFE6] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            <Sparkles className="w-3.5 h-3.5" />
            Private Studio Brief
          </span>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1D1B]">
            Tell Us About Your Space
          </h2>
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
          {configured ? 'Google Sheets Connected' : 'Sheets URL Missing'}
        </span>
      </div>

      {sheetsError && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              {sheetsError.status === 'duplicate'
                ? 'Duplicate Submission Prevented'
                : 'Could Not Verify Storage in Google Sheets'}
            </p>
            <p className="mt-0.5 text-rose-800/90">{sheetsError.message}</p>
          </div>
        </div>
      )}

      {/* Honeypot trap */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="consult-website-url">Leave empty</label>
        <input
          id="consult-website-url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('websiteUrl')}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            disabled={submitting}
            placeholder="e.g., Anirudh Deshpande"
            {...register('fullName', {
              required: 'Please enter your full name',
              minLength: { value: 2, message: 'Enter at least 2 characters' },
            })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/20"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
            Mobile Number *
          </label>
          <input
            type="tel"
            disabled={submitting}
            placeholder="e.g., +91 98490 12345"
            {...register('phone', {
              required: 'Please provide a valid mobile number',
              validate: (val) =>
                INDIAN_PHONE_REGEX.test(normalizePhoneForCheck(val)) ||
                'Enter a valid 10-digit Indian mobile number (with optional +91)',
            })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/20"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            disabled={submitting}
            placeholder="name@example.com"
            {...register('email', {
              required: 'Email address is required',
              pattern: { value: EMAIL_REGEX, message: 'Enter a valid email address' },
            })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/20"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
            Location / City *
          </label>
          <input
            type="text"
            disabled={submitting}
            placeholder="Hyderabad / Karimnagar / Warangal"
            {...register('city', { required: 'Location is required' })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/20"
          />
          {errors.city && (
            <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
            Property Type *
          </label>
          <select
            disabled={submitting}
            {...register('propertyType', { required: true })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
          >
            <option>2 BHK Apartment</option>
            <option>3 BHK Apartment</option>
            <option>4 BHK Luxury Apartment</option>
            <option>Independent Villa / Duplex</option>
            <option>Penthouse</option>
            <option>Corporate Office</option>
            <option>Commercial / Retail / Clinic</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
            Project / Service Type *
          </label>
          <select
            disabled={submitting}
            {...register('interestedService', { required: true })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
          >
            {services.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
            Budget Range *
          </label>
          <select
            disabled={submitting}
            {...register('budget', { required: true })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
          >
            <option>Below ₹5 Lakhs</option>
            <option>₹5–10 Lakhs</option>
            <option>₹10–20 Lakhs</option>
            <option>₹20–30 Lakhs</option>
            <option>₹30–50 Lakhs</option>
            <option>Above ₹50 Lakhs</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
              Preferred Date *
            </label>
            <input
              type="date"
              disabled={submitting}
              {...register('preferredDate', { required: 'Select a date' })}
              className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-3 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
              Preferred Time
            </label>
            <select
              disabled={submitting}
              {...register('preferredTime')}
              className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-3 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
            >
              <option>10:00 AM – 12:00 PM</option>
              <option>11:00 AM – 1:00 PM</option>
              <option>2:00 PM – 4:00 PM</option>
              <option>4:00 PM – 6:30 PM</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
          Project Description & Floor Plan Notes
        </label>
        <textarea
          rows={4}
          disabled={submitting}
          placeholder="Share carpet area (sq.ft), possession status, preferred aesthetic (warm minimalism, contemporary stone, etc.), or rooms to prioritize..."
          {...register('projectDescription', {
            maxLength: { value: 1500, message: 'Keep description under 1500 characters' },
          })}
          className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/20"
        />
        {errors.projectDescription && (
          <p className="mt-1 text-xs text-rose-600">{errors.projectDescription.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#4A453F]">
          <input
            type="checkbox"
            disabled={submitting}
            {...register('privacyConsent', {
              required: 'Please accept the privacy notice before submitting',
            })}
            className="mt-0.5 rounded border-[#D9CEBD] text-[#9A7B4F] focus:ring-[#9A7B4F]"
          />
          <span>
            I agree to the studio storing my contact and project details solely to respond to this consultation request.{' '}
            <span className="text-[#9A7B4F] font-semibold">*</span>
          </span>
        </label>
        {errors.privacyConsent && (
          <p className="mt-1 text-xs text-rose-600">{errors.privacyConsent.message}</p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="space-y-1">
          <p className="text-xs text-[#9C8E7D] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#9A7B4F]" />
            Complimentary 45-minute architect consultation (Studio or Video).
          </p>
          <p className="text-[11px] text-[#9C8E7D] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9A7B4F]" />
            Verified storage directly in our studio Google Sheet.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-[#FAF8F5] hover:bg-[#9A7B4F] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving Request...
            </>
          ) : (
            <>
              Confirm Consultation Request
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
};
