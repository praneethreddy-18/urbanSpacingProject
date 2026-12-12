import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LUXURY_EASE } from '@/components/common/MotionReveal';
import {
  BUDGET_RANGES,
  EXPECTED_TIMELINES,
  PROJECT_TYPES,
  normalizePhoneForCheck,
} from '@/components/forms/EnquiryForm';
import {
  GoogleSheetsSubmissionResult,
  submitEnquiryToGoogleSheets,
} from '@/services/googleSheetsService';
import { isGoogleScriptConfigured } from '@/config/environment';

const INDIAN_PHONE_REGEX = /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type StepNum = 1 | 2 | 3;

export const ProgressiveScrollEnquiryPopup: React.FC = () => {
  const location = useLocation();
  const {
    progressiveDraft,
    updateProgressiveDraft,
    resetProgressiveDraft,
    progressiveConfirmedLead,
    setProgressiveConfirmedLead,
    showToast,
  } = useApp();

  const isFormPage =
    location.pathname.startsWith('/contact') ||
    location.pathname.startsWith('/book-consultation');

  const [isOpen, setIsOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<StepNum>(1);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<GoogleSheetsSubmissionResult | null>(null);
  const inFlightRef = useRef(false);

  // Track which scroll milestones have already popped in this session so scrolling back up/down isn't repetitive
  const triggeredMilestonesRef = useRef<Set<StepNum>>(new Set());

  const step1Done =
    progressiveDraft.fullName.trim().length >= 2 &&
    INDIAN_PHONE_REGEX.test(normalizePhoneForCheck(progressiveDraft.phone)) &&
    EMAIL_REGEX.test(progressiveDraft.email.trim());

  const step2Done =
    progressiveDraft.location.trim().length >= 2 &&
    progressiveDraft.projectType.trim().length > 0 &&
    progressiveDraft.budgetRange.trim().length > 0;

  const completedStepsCount = (step1Done ? 1 : 0) + (step2Done ? 1 : 0) + (progressiveConfirmedLead ? 1 : 0);

  useEffect(() => {
    if (isFormPage || progressiveConfirmedLead) return;

    const handleScroll = () => {
      if (isOpen) return;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 200) return;

      const pct = (scrollTop / docHeight) * 100;

      // Milestone 1 (~24%): Ask Name, Phone, Email
      if (pct >= 24 && pct < 54 && !step1Done && !triggeredMilestonesRef.current.has(1)) {
        triggeredMilestonesRef.current.add(1);
        setActiveStep(1);
        setIsOpen(true);
        return;
      }

      // Milestone 2 (~56%): Ask Location, Project Type, Budget
      if (pct >= 56 && pct < 80 && !step2Done && !triggeredMilestonesRef.current.has(2)) {
        triggeredMilestonesRef.current.add(2);
        setActiveStep(2);
        setIsOpen(true);
        return;
      }

      // Milestone 3 (~82%): Ask Timeline, Message, Privacy Consent & Submit single record
      if (pct >= 82 && !triggeredMilestonesRef.current.has(3)) {
        triggeredMilestonesRef.current.add(3);
        setActiveStep(3);
        setIsOpen(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFormPage, isOpen, progressiveConfirmedLead, step1Done, step2Done]);

  if (isFormPage) return null;

  const validateStep1 = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (progressiveDraft.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name';
    }
    if (!INDIAN_PHONE_REGEX.test(normalizePhoneForCheck(progressiveDraft.phone))) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number';
    }
    if (!EMAIL_REGEX.test(progressiveDraft.email.trim())) {
      errs.email = 'Enter a valid email address';
    }
    return errs;
  };

  const validateStep2 = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (progressiveDraft.location.trim().length < 2) {
      errs.location = 'Please enter your city or locality';
    }
    if (!progressiveDraft.projectType) {
      errs.projectType = 'Select a project type';
    }
    if (!progressiveDraft.budgetRange) {
      errs.budgetRange = 'Select a budget range';
    }
    return errs;
  };

  const validateStep3 = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (!progressiveDraft.expectedTimeline) {
      errs.expectedTimeline = 'Select your expected timeline';
    }
    if (!progressiveDraft.privacyConsent) {
      errs.privacyConsent = 'Privacy consent is required to submit';
    }
    return errs;
  };

  const handleSaveStep1 = () => {
    const errs = validateStep1();
    if (Object.keys(errs).length > 0) {
      setStepErrors(errs);
      return;
    }
    setStepErrors({});
    triggeredMilestonesRef.current.add(1);
    setIsOpen(false);
    showToast(
      `Thanks, ${progressiveDraft.fullName.split(' ')[0]}!`,
      'Step 1 saved. Continue scrolling to add your project scope.',
      'info'
    );
  };

  const handleSaveStep2 = () => {
    const errs = validateStep2();
    if (Object.keys(errs).length > 0) {
      setStepErrors(errs);
      return;
    }
    setStepErrors({});
    triggeredMilestonesRef.current.add(2);
    setIsOpen(false);
    showToast(
      'Project scope noted',
      'Scroll down when ready to confirm your timeline and submit as one record.',
      'info'
    );
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const e1 = validateStep1();
    if (Object.keys(e1).length > 0) {
      setStepErrors(e1);
      setActiveStep(1);
      showToast('Complete Step 1 first', 'Please fill your name, phone, and email.', 'warning');
      return;
    }

    const e2 = validateStep2();
    if (Object.keys(e2).length > 0) {
      setStepErrors(e2);
      setActiveStep(2);
      showToast(
        'Complete Step 2 next',
        'Please specify your location, project type, and budget.',
        'warning'
      );
      return;
    }

    const e3 = validateStep3();
    if (Object.keys(e3).length > 0) {
      setStepErrors(e3);
      return;
    }

    setStepErrors({});
    inFlightRef.current = true;
    setSubmitting(true);
    setSubmitResult(null);

    try {
      const result = await submitEnquiryToGoogleSheets({
        ...progressiveDraft,
        leadSource: 'Progressive Scroll Journey',
      });
      setSubmitResult(result);

      if (result.verified && result.leadId) {
        setProgressiveConfirmedLead({
          leadId: result.leadId,
          submissionDate: result.submissionDate,
        });
        resetProgressiveDraft();
        showToast(
          'Complete Enquiry Saved to Sheet',
          `All 3 steps saved as one single record (${result.leadId}).`,
          'success'
        );
      } else {
        showToast(
          result.status === 'unconfigured'
            ? 'Google Sheets Not Configured'
            : 'Submission Not Confirmed',
          result.message,
          result.status === 'unconfigured' || result.status === 'duplicate' ? 'warning' : 'error'
        );
      }
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const handleDismiss = () => {
    setIsOpen(false);
    setStepErrors({});
  };

  const configured = isGoogleScriptConfigured();

  return (
    <>
      {/* Compact Re-open Pill at bottom-left when popup is closed */}
      {!isOpen && (
        <motion.button
          type="button"
          onClick={() => {
            if (progressiveConfirmedLead) {
              setIsOpen(true);
              return;
            }
            setActiveStep(!step1Done ? 1 : !step2Done ? 2 : 3);
            setIsOpen(true);
          }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.45, ease: LUXURY_EASE }}
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#D9CEBD] bg-[#1F1D1B]/95 px-4 py-3 text-xs font-medium text-[#FAF8F5] shadow-xl backdrop-blur-md hover:border-[#C9A978] transition"
        >
          <Sparkles className="w-4 h-4 text-[#C9A978]" />
          {progressiveConfirmedLead ? (
            <span>
              Enquiry Saved (<span className="font-mono text-[#C9A978]">{progressiveConfirmedLead.leadId}</span>)
            </span>
          ) : (
            <span>
              Quick Project Brief{' '}
              <span className="ml-1 rounded-full bg-[#B08D57] px-2 py-0.5 text-[10px] font-bold text-[#1F1D1B]">
                {completedStepsCount}/3
              </span>
            </span>
          )}
        </motion.button>
      )}

      {/* Progressive Scroll Popup Card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="fixed bottom-5 left-4 right-4 sm:left-5 sm:right-auto z-50 sm:w-[400px] overflow-hidden rounded-3xl border border-[#D9CEBD] bg-[#FAF8F5] shadow-2xl"
          >
            {/* Header */}
            <div className="bg-[#1F1D1B] px-5 py-4 text-[#FAF8F5]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A978]">
                    <Sparkles className="w-3 h-3" />
                    {progressiveConfirmedLead
                      ? 'Enquiry Verified'
                      : `Step ${activeStep} of 3 · Guided Enquiry`}
                  </div>
                  <h3 className="mt-1 font-serif text-xl font-medium text-white">
                    {progressiveConfirmedLead
                      ? 'Thank You — Saved to Studio Sheet'
                      : activeStep === 1
                        ? 'May We Know Who’s Exploring?'
                        : activeStep === 2
                          ? progressiveDraft.fullName
                            ? `Hi ${progressiveDraft.fullName.split(' ')[0]}, Tell Us About Your Space`
                            : 'Your Space & Budget'
                          : 'Final Step — Timeline & Notes'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="rounded-lg p-1 text-[#D9CEBD] hover:bg-white/10 hover:text-white"
                  aria-label="Minimize popup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 3-Step Indicator Pills */}
              {!progressiveConfirmedLead && (
                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {([
                    { num: 1 as StepNum, label: '1. Contact', done: step1Done },
                    { num: 2 as StepNum, label: '2. Project', done: step2Done },
                    { num: 3 as StepNum, label: '3. Submit', done: false },
                  ]).map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => {
                        setStepErrors({});
                        setActiveStep(s.num);
                      }}
                      className={`rounded-full py-1 px-2 text-[10px] font-semibold transition ${
                        activeStep === s.num
                          ? 'bg-[#B08D57] text-[#1F1D1B]'
                          : s.done
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            : 'bg-white/10 text-[#D9CEBD]/80 hover:bg-white/15'
                      }`}
                    >
                      {s.done && activeStep !== s.num ? `✓ ${s.label.slice(3)}` : s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {progressiveConfirmedLead ? (
                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        Single Unified Record Saved ({progressiveConfirmedLead.leadId})
                      </p>
                      <p className="mt-1 text-emerald-800/90">
                        All details collected across your scroll journey have been stored as one complete row in our Google Sheet
                        {progressiveConfirmedLead.submissionDate
                          ? ` on ${progressiveConfirmedLead.submissionDate}`
                          : ''}
                        .
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setProgressiveConfirmedLead(null);
                        setSubmitResult(null);
                        triggeredMilestonesRef.current.clear();
                        setActiveStep(1);
                      }}
                      className="text-xs font-medium text-[#9A7B4F] hover:underline"
                    >
                      Start another enquiry
                    </button>
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="rounded-full bg-[#1F1D1B] px-5 py-2 text-xs font-semibold text-white"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFinalSubmit} noValidate className="space-y-3.5 text-xs">
                  {/* Honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={progressiveDraft.websiteUrl}
                      onChange={(e) => updateProgressiveDraft({ websiteUrl: e.target.value })}
                    />
                  </div>

                  {submitResult && !submitResult.verified && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-900">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{submitResult.message}</span>
                    </div>
                  )}

                  {activeStep === 1 && (
                    <>
                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={progressiveDraft.fullName}
                          onChange={(e) =>
                            updateProgressiveDraft({ fullName: e.target.value })
                          }
                          placeholder="e.g., Anirudh Deshpande"
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        />
                        {stepErrors.fullName && (
                          <p className="mt-1 text-[11px] text-rose-600">{stepErrors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={progressiveDraft.phone}
                          onChange={(e) => updateProgressiveDraft({ phone: e.target.value })}
                          placeholder="+91 98490 24680"
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        />
                        {stepErrors.phone && (
                          <p className="mt-1 text-[11px] text-rose-600">{stepErrors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={progressiveDraft.email}
                          onChange={(e) => updateProgressiveDraft({ email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        />
                        {stepErrors.email && (
                          <p className="mt-1 text-[11px] text-rose-600">{stepErrors.email}</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={handleDismiss}
                          className="text-xs text-[#9C8E7D] hover:text-[#1F1D1B]"
                        >
                          Skip for now
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveStep1}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1D1B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition"
                        >
                          Save &amp; Continue Scrolling
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}

                  {activeStep === 2 && (
                    <>
                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Location / City *
                        </label>
                        <input
                          type="text"
                          value={progressiveDraft.location}
                          onChange={(e) =>
                            updateProgressiveDraft({ location: e.target.value })
                          }
                          placeholder="e.g., Jubilee Hills, Hyderabad"
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        />
                        {stepErrors.location && (
                          <p className="mt-1 text-[11px] text-rose-600">{stepErrors.location}</p>
                        )}
                      </div>

                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Project Type *
                        </label>
                        <select
                          value={progressiveDraft.projectType}
                          onChange={(e) =>
                            updateProgressiveDraft({ projectType: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        >
                          <option value="">Select project type</option>
                          {PROJECT_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        {stepErrors.projectType && (
                          <p className="mt-1 text-[11px] text-rose-600">
                            {stepErrors.projectType}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Budget Range *
                        </label>
                        <select
                          value={progressiveDraft.budgetRange}
                          onChange={(e) =>
                            updateProgressiveDraft({ budgetRange: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        >
                          <option value="">Select budget range</option>
                          {BUDGET_RANGES.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                        {stepErrors.budgetRange && (
                          <p className="mt-1 text-[11px] text-rose-600">
                            {stepErrors.budgetRange}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={handleDismiss}
                          className="text-xs text-[#9C8E7D] hover:text-[#1F1D1B]"
                        >
                          Skip for now
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveStep2}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1D1B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition"
                        >
                          Save &amp; Keep Scrolling
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}

                  {activeStep === 3 && (
                    <>
                      {/* Show quick summary of collected Step 1 & 2 details */}
                      <div className="rounded-xl border border-[#EAE2D6] bg-white p-3 text-[11px] text-[#4A453F] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#1F1D1B]">
                            Combined Record Preview
                          </span>
                          <span
                            className={`font-semibold ${
                              configured ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {configured ? 'Sheets Ready' : 'URL Missing'}
                          </span>
                        </div>
                        <div className="truncate">
                          {progressiveDraft.fullName || 'Name pending'} ·{' '}
                          {progressiveDraft.phone || 'Phone pending'}
                        </div>
                        <div className="truncate text-[#9A7B4F]">
                          {progressiveDraft.location || 'Location pending'} ·{' '}
                          {progressiveDraft.projectType || 'Project pending'} ·{' '}
                          {progressiveDraft.budgetRange || 'Budget pending'}
                        </div>
                      </div>

                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Expected Timeline *
                        </label>
                        <select
                          value={progressiveDraft.expectedTimeline}
                          onChange={(e) =>
                            updateProgressiveDraft({ expectedTimeline: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        >
                          <option value="">Select expected timeline</option>
                          {EXPECTED_TIMELINES.map((tl) => (
                            <option key={tl} value={tl}>
                              {tl}
                            </option>
                          ))}
                        </select>
                        {stepErrors.expectedTimeline && (
                          <p className="mt-1 text-[11px] text-rose-600">
                            {stepErrors.expectedTimeline}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="font-semibold text-[#4A453F] block mb-1">
                          Message / Floor Plan Notes (Optional)
                        </label>
                        <textarea
                          rows={2}
                          value={progressiveDraft.message}
                          onChange={(e) => updateProgressiveDraft({ message: e.target.value })}
                          placeholder="Carpet area, room priorities, or style preference..."
                          className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2 text-sm focus:border-[#9A7B4F] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="flex items-start gap-2 cursor-pointer text-[11px] text-[#4A453F]">
                          <input
                            type="checkbox"
                            checked={progressiveDraft.privacyConsent}
                            onChange={(e) =>
                              updateProgressiveDraft({ privacyConsent: e.target.checked })
                            }
                            className="mt-0.5 rounded border-[#D9CEBD] text-[#9A7B4F]"
                          />
                          <span>
                            I agree to the studio storing these enquiry details to respond to my project request. *
                          </span>
                        </label>
                        {stepErrors.privacyConsent && (
                          <p className="mt-1 text-[11px] text-rose-600">
                            {stepErrors.privacyConsent}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#9C8E7D]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#9A7B4F]" />
                          Saves as 1 row
                        </span>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] disabled:opacity-60 transition"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              Submit Complete Enquiry
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
