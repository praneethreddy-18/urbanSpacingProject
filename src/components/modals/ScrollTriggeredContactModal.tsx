import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Loader2,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LUXURY_EASE } from '@/components/common/MotionReveal';
import {
  GoogleSheetsSubmissionResult,
  upsertProgressiveLeadToGoogleSheets,
} from '@/services/googleSheetsService';

interface ScrollTriggeredContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPhoneSubmitted?: () => void;
  triggerSource?: string;
}

interface ContactStepFormState {
  phone: string;
  fullName: string;
  email: string;
  interestedService: string;
  message: string;
  websiteUrl: string;
}

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SESSION_LEAD_ID_KEY = 'urban_spacing_progressive_lead_id';

const STEP_META = [
  {
    step: 1,
    eyebrow: 'Step 1 of 4 · Priority Connect',
    title: "Let's Start With Your Phone Number",
    subtitle: 'Share your number so our design team can connect with you.',
  },
  {
    step: 2,
    eyebrow: 'Step 2 of 4 · Personal Details',
    title: 'How Should We Address You?',
    subtitle: 'Add your name and email so we can share floor plan notes & references.',
  },
  {
    step: 3,
    eyebrow: 'Step 3 of 4 · Project Scope',
    title: 'What Are You Planning?',
    subtitle: 'Select your primary service interest and tell us briefly about your space.',
  },
  {
    step: 4,
    eyebrow: 'Step 4 of 4 · Final Review',
    title: 'Review & Submit Enquiry',
    subtitle: 'Confirm your details below before sending to our Kothapet studio.',
  },
] as const;

export const ScrollTriggeredContactModal: React.FC<ScrollTriggeredContactModalProps> = ({
  isOpen,
  onClose,
  onPhoneSubmitted,
  triggerSource = 'Scroll-Triggered Contact Popup',
}) => {
  const { services, submitConsultationLead, openWhatsAppModal, showToast } = useApp();
  const activeServices = services.filter((s) => s.isActive);

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState<ContactStepFormState>({
    phone: '',
    fullName: '',
    email: '',
    interestedService: activeServices[0]?.name || 'Floor Plans',
    message: '',
    websiteUrl: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactStepFormState, string>>>({});
  const [leadId, setLeadId] = useState<string>(() => {
    return sessionStorage.getItem(SESSION_LEAD_ID_KEY) || '';
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<GoogleSheetsSubmissionResult | null>(null);
  const [completed, setCompleted] = useState(false);
  const inFlightRef = useRef(false);

  // Close on Escape key for modal accessibility
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  const updateField = <K extends keyof ContactStepFormState>(
    key: K,
    val: ContactStepFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Partial<Record<keyof ContactStepFormState, string>> = {};
    const digits = form.phone.replace(/\D/g, '').replace(/^91/, '');

    if (targetStep === 1) {
      if (!INDIAN_PHONE_REGEX.test(digits)) {
        nextErrors.phone = 'Enter a valid 10-digit Indian mobile number';
      }
    }

    if (targetStep === 2) {
      if (!form.fullName.trim()) {
        nextErrors.fullName = 'Name is required';
      }
      if (!form.email.trim()) {
        nextErrors.email = 'Email is required';
      } else if (!EMAIL_REGEX.test(form.email.trim())) {
        nextErrors.email = 'Enter a valid email address';
      }
    }

    if (targetStep === 3) {
      if (!form.message.trim()) {
        nextErrors.message = 'Please enter a short message';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const syncProgressiveLead = async (
    status: 'Incomplete' | 'Completed'
  ): Promise<GoogleSheetsSubmissionResult | null> => {
    const digits = form.phone.replace(/\D/g, '').replace(/^91/, '');
    if (!INDIAN_PHONE_REGEX.test(digits)) return null;

    const res = await upsertProgressiveLeadToGoogleSheets({
      leadId: leadId || undefined,
      phone: digits,
      fullName: form.fullName,
      email: form.email,
      location: 'Hyderabad',
      projectType: form.interestedService,
      message: form.message,
      submissionStatus: status,
      leadSource: triggerSource,
      websiteUrl: form.websiteUrl,
    });

    if (res.verified && res.leadId) {
      setLeadId(res.leadId);
      sessionStorage.setItem(SESSION_LEAD_ID_KEY, res.leadId);
    }

    return res;
  };

  const handleContinue = async () => {
    if (inFlightRef.current) return;
    if (!validateStep(step)) return;

    inFlightRef.current = true;
    setSubmitting(true);
    setSubmitResult(null);

    try {
      // Save or update the same Incomplete lead record as user progresses from Step 1 onward
      const res = await syncProgressiveLead('Incomplete');

      if (step === 1 && res && !res.verified && res.status === 'error') {
        setSubmitResult(res);
      }

      if (step === 1) {
        onPhoneSubmitted?.();
      }

      if (step === 1 && !leadId) {
        const localLead = submitConsultationLead({
          fullName: form.fullName.trim() || `Incomplete Lead (${form.phone})`,
          phone: `+91 ${form.phone.replace(/\D/g, '').slice(-10)}`,
          email: form.email.trim() || '—',
          city: 'Hyderabad',
          propertyType: 'General Inquiry',
          interestedService: form.interestedService,
          budget: 'To Be Discussed',
          preferredDate: new Date().toISOString().slice(0, 10),
          preferredTime: '11:00 AM – 1:00 PM',
          projectDescription: form.message.trim() || 'Phone captured at Step 1 (Incomplete)',
          leadSource: triggerSource,
        });
        if (!res?.leadId) {
          setLeadId(localLead.leadId);
          sessionStorage.setItem(SESSION_LEAD_ID_KEY, localLead.leadId);
        }
      }

      setDirection(1);
      setStep((s) => Math.min(4, s + 1));
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    setDirection(-1);
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleJumpEdit = (targetStep: number) => {
    setDirection(-1);
    setErrors({});
    setStep(targetStep);
  };

  const handleFinalSubmit = async () => {
    if (inFlightRef.current) return;
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    inFlightRef.current = true;
    setSubmitting(true);
    setSubmitResult(null);

    try {
      const res = await syncProgressiveLead('Completed');
      setSubmitResult(res);

      const finalId = res?.leadId || leadId || `LD-${Date.now().toString().slice(-6)}`;
      submitConsultationLead({
        fullName: form.fullName.trim(),
        phone: `+91 ${form.phone.replace(/\D/g, '').slice(-10)}`,
        email: form.email.trim(),
        city: 'Hyderabad',
        propertyType: 'General Inquiry',
        interestedService: form.interestedService,
        budget: 'To Be Discussed',
        preferredDate: new Date().toISOString().slice(0, 10),
        preferredTime: '11:00 AM – 1:00 PM',
        projectDescription: form.message.trim(),
        leadSource: triggerSource,
      });

      if (res?.verified || !res || res.status === 'duplicate') {
        setCompleted(true);
        sessionStorage.removeItem(SESSION_LEAD_ID_KEY);
        showToast(
          'Enquiry Submitted',
          `Reference ${finalId} saved. Our design team will contact you shortly.`,
          'success'
        );
      } else {
        showToast('Could Not Verify Submission', res.message, 'error');
      }
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    if (completed) {
      setCompleted(false);
      setStep(1);
      setForm({
        phone: '',
        fullName: '',
        email: '',
        interestedService: activeServices[0]?.name || 'Floor Plans',
        message: '',
        websiteUrl: '',
      });
      setLeadId('');
      setSubmitResult(null);
    }
    onClose();
  };

  const meta = STEP_META[step - 1] || STEP_META[0];
  const progressPct = completed ? 100 : Math.round((step / 4) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141210]/75 backdrop-blur-md p-4"
          onClick={handleResetAndClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="scroll-contact-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.4, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#D9CEBD] bg-[#FAF8F5] shadow-2xl"
          >
            {/* Dark Charcoal & Champagne Header */}
            <div className="bg-[#1F1D1B] px-6 sm:px-7 py-5 text-white border-b border-[#C9A978]/25">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C9A978]">
                    {completed ? 'Enquiry Confirmed' : meta.eyebrow}
                  </span>
                  <h2
                    id="scroll-contact-modal-title"
                    className="mt-1 font-serif text-2xl sm:text-3xl font-medium leading-tight text-white"
                  >
                    {completed ? 'Thank You for Reaching Out' : meta.title}
                  </h2>
                  {!completed && (
                    <p className="mt-1 text-xs text-[#D9CEBD]/85">{meta.subtitle}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleResetAndClose}
                  aria-label="Close consultation modal"
                  className="rounded-full border border-white/15 p-2 text-[#D9CEBD] hover:bg-white/10 hover:text-white transition shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Minimal Gold Step Progress Bar */}
              {!completed && (
                <div className="mt-4 space-y-1.5">
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={false}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.4, ease: LUXURY_EASE }}
                      className="h-full rounded-full bg-gradient-to-r from-[#9A7B4F] via-[#C9A978] to-[#FAF8F5]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-6 sm:p-7">
              {/* Honeypot Trap */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.websiteUrl}
                onChange={(e) => updateField('websiteUrl', e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {completed ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-3 space-y-4"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  {leadId && (
                    <span className="inline-block rounded-full bg-[#1F1D1B] px-4 py-1 text-[11px] font-semibold text-[#C9A978]">
                      Reference ID: <span className="font-mono">{leadId}</span>
                    </span>
                  )}
                  <p className="text-sm leading-relaxed text-[#4A453F]">
                    Your enquiry has been received. Our Kothapet design advisor will reach you shortly on{' '}
                    <strong className="text-[#1F1D1B]">+91 {form.phone}</strong>.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleResetAndClose();
                        openWhatsAppModal({
                          pageTitle: 'Consultation Confirmed',
                          pagePath: '/',
                          contextType: 'consultation',
                        });
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-[#25D366] px-5 py-2.5 text-xs font-semibold text-[#1EBE5D] hover:bg-emerald-50 transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Chat on WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="rounded-full bg-[#1F1D1B] px-7 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
                    >
                      Done
                    </button>
                  </div>
                </motion.div>
              ) : (
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: direction * 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -18 }}
                    transition={{ duration: 0.28, ease: LUXURY_EASE }}
                    className="space-y-5"
                  >
                    {/* STEP 1: PHONE NUMBER (HIGHEST PRIORITY) */}
                    {step === 1 && (
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="popup-phone-input"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-2"
                          >
                            Phone Number *
                          </label>
                          <div className="flex overflow-hidden rounded-2xl border border-[#D9CEBD] bg-white shadow-sm focus-within:border-[#9A7B4F] focus-within:ring-2 focus-within:ring-[#9A7B4F]/15">
                            <span className="flex items-center border-r border-[#EAE2D6] bg-[#F4EFE6] px-4 text-sm font-semibold text-[#1F1D1B]">
                              +91
                            </span>
                            <input
                              id="popup-phone-input"
                              type="tel"
                              maxLength={10}
                              autoFocus
                              disabled={submitting}
                              value={form.phone}
                              onChange={(e) =>
                                updateField('phone', e.target.value.replace(/[^\d]/g, ''))
                              }
                              placeholder="Enter 10-digit mobile number"
                              className="w-full px-4 py-3.5 text-base font-medium text-[#1F1D1B] placeholder:text-[#9C8E7D] focus:outline-none"
                            />
                          </div>
                          {errors.phone && (
                            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.phone}</p>
                          )}
                        </div>

                        <div className="flex items-start gap-2 rounded-xl border border-[#EAE2D6] bg-[#F4EFE6]/70 p-3 text-[11px] leading-relaxed text-[#4A453F]">
                          <ShieldCheck className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-0.5" />
                          <span>
                            By continuing, you consent to Urban Spacing Interiors saving your phone number to follow up on your consultation enquiry.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* STEP 2: FULL NAME & EMAIL */}
                    {step === 2 && (
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="popup-fullname-input"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5"
                          >
                            Full Name *
                          </label>
                          <input
                            id="popup-fullname-input"
                            type="text"
                            autoFocus
                            disabled={submitting}
                            value={form.fullName}
                            onChange={(e) => updateField('fullName', e.target.value)}
                            placeholder="Your name"
                            className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/15"
                          />
                          {errors.fullName && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.fullName}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="popup-email-input"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5"
                          >
                            Email *
                          </label>
                          <input
                            id="popup-email-input"
                            type="email"
                            disabled={submitting}
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            placeholder="you@domain.com"
                            className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/15"
                          />
                          {errors.email && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* STEP 3: SERVICE INTEREST & MESSAGE */}
                    {step === 3 && (
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="popup-service-select"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5"
                          >
                            Service Interest
                          </label>
                          <select
                            id="popup-service-select"
                            disabled={submitting}
                            value={form.interestedService}
                            onChange={(e) => updateField('interestedService', e.target.value)}
                            className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/15"
                          >
                            {services.map((s) => (
                              <option key={s.id} value={s.name}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="popup-message-textarea"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5"
                          >
                            Your Message *
                          </label>
                          <textarea
                            id="popup-message-textarea"
                            rows={3}
                            autoFocus
                            disabled={submitting}
                            value={form.message}
                            onChange={(e) => updateField('message', e.target.value)}
                            placeholder="Tell us about your property location, approximate area, and timeline..."
                            className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/15"
                          />
                          {errors.message && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.message}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* STEP 4: REVIEW & SUBMIT */}
                    {step === 4 && (
                      <div className="space-y-3 rounded-2xl border border-[#EAE2D6] bg-white p-4 text-xs">
                        <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-2.5">
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-[#9C8E7D]">
                              Phone Number
                            </div>
                            <div className="font-semibold text-sm text-[#1F1D1B]">
                              +91 {form.phone}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleJumpEdit(1)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A7B4F] hover:underline"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
                          </button>
                        </div>

                        <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-2.5">
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-[#9C8E7D]">
                              Name &amp; Email
                            </div>
                            <div className="font-semibold text-[#1F1D1B]">{form.fullName}</div>
                            <div className="text-[#4A453F]">{form.email}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleJumpEdit(2)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A7B4F] hover:underline"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
                          </button>
                        </div>

                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-[#9C8E7D]">
                              Service &amp; Message
                            </div>
                            <div className="font-semibold text-[#9A7B4F]">
                              {form.interestedService}
                            </div>
                            <p className="mt-0.5 text-[#4A453F] leading-relaxed">
                              {form.message}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleJumpEdit(3)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A7B4F] hover:underline shrink-0"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
                          </button>
                        </div>
                      </div>
                    )}

                    {submitResult && !submitResult.verified && submitResult.status === 'error' && (
                      <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{submitResult.message}</span>
                      </div>
                    )}

                    {/* Step Navigation Footer */}
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE2D6]">
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={handleBack}
                          disabled={submitting}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#D9CEBD] px-5 py-2.5 text-xs font-semibold text-[#1F1D1B] hover:border-[#1F1D1B] transition"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          Back
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            handleResetAndClose();
                            openWhatsAppModal({
                              pageTitle: 'Step-by-Step Contact Modal',
                              pagePath: '/',
                              contextType: 'general',
                            });
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1EBE5D] hover:underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp Instead
                        </button>
                      )}

                      {step < 4 ? (
                        <button
                          type="button"
                          onClick={handleContinue}
                          disabled={submitting}
                          className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#9A7B4F] disabled:opacity-60 transition"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              Continue
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleFinalSubmit}
                          disabled={submitting}
                          className="inline-flex items-center gap-2 rounded-full bg-[#C9A978] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#141210] shadow-md hover:bg-[#1F1D1B] hover:text-white disabled:opacity-60 transition"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <PhoneCall className="w-3.5 h-3.5" />
                              Submit Enquiry
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
