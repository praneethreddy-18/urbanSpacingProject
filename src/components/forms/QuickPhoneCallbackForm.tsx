import React, { useRef, useState } from 'react';
import { CheckCircle2, Loader2, PhoneCall, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  GoogleSheetsSubmissionResult,
  submitPhoneCallbackToGoogleSheets,
} from '@/services/googleSheetsService';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

interface QuickPhoneCallbackFormProps {
  leadSource?: string;
  projectType?: string;
  budgetRange?: string;
  message?: string;
  buttonLabel?: string;
  variant?: 'dark' | 'light';
}

export const QuickPhoneCallbackForm: React.FC<QuickPhoneCallbackFormProps> = ({
  leadSource = 'Quick Phone Callback',
  projectType,
  budgetRange,
  message,
  buttonLabel = 'Get Free Call',
  variant = 'dark',
}) => {
  const { showToast } = useApp();
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<GoogleSheetsSubmissionResult | null>(null);
  const inFlightRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const cleaned = phone.replace(/\D/g, '').replace(/^91/, '');
    if (!INDIAN_MOBILE_REGEX.test(cleaned)) {
      setError('Enter a valid 10-digit Indian mobile number');
      return;
    }

    setError('');
    inFlightRef.current = true;
    setSubmitting(true);
    setResult(null);

    try {
      const res = await submitPhoneCallbackToGoogleSheets({
        phone: cleaned,
        projectType,
        budgetRange,
        message,
        leadSource,
        websiteUrl: honeypot,
      });

      setResult(res);

      if (res.verified) {
        showToast(
          'Callback Number Saved',
          `Reference ${res.leadId} sent to Urban Spacing team. We will call you shortly.`,
          'success'
        );
        setPhone('');
      } else {
        showToast(
          res.status === 'duplicate' ? 'Already Received' : 'Could Not Save Number',
          res.message,
          res.status === 'duplicate' || res.status === 'unconfigured' ? 'warning' : 'error'
        );
      }
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  if (result?.verified) {
    return (
      <div
        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-xs ${
          variant === 'dark'
            ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-100'
            : 'border-emerald-200 bg-emerald-50 text-emerald-900'
        }`}
      >
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        <div className="flex-1">
          <div className="font-semibold">
            Callback Confirmed · Ref <span className="font-mono">{result.leadId}</span>
          </div>
          <p className="opacity-85 mt-0.5">
            Our design advisor will call you shortly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResult(null)}
          className="text-[11px] underline opacity-80 hover:opacity-100 shrink-0"
        >
          Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div
        className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl sm:rounded-full border p-1.5 backdrop-blur-md transition ${
          variant === 'dark'
            ? 'border-white/20 bg-white/10 focus-within:border-[#C9A978]'
            : 'border-[#D9CEBD] bg-white focus-within:border-[#9A7B4F] shadow-sm'
        }`}
      >
        <div className="flex flex-1 items-center pl-3">
          <span
            className={`mr-2.5 inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
              variant === 'dark' ? 'text-[#C9A978]' : 'text-[#1F1D1B]'
            }`}
          >
            +91
          </span>
          <input
            type="tel"
            maxLength={10}
            disabled={submitting}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/[^\d]/g, ''));
              if (error) setError('');
            }}
            placeholder="Enter 10-digit mobile number"
            className={`w-full bg-transparent py-2.5 pr-3 text-sm focus:outline-none ${
              variant === 'dark'
                ? 'text-white placeholder:text-[#D9CEBD]/60'
                : 'text-[#1F1D1B] placeholder:text-[#9C8E7D]'
            }`}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-full bg-[#B08D57] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#1F1D1B] hover:bg-[#C9A978] disabled:opacity-60 transition shrink-0"
        >
          {submitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <PhoneCall className="w-3.5 h-3.5" />
              {buttonLabel}
            </>
          )}
        </button>
      </div>

      {error && (
        <p
          className={`text-xs pl-3 ${
            variant === 'dark' ? 'text-rose-400' : 'text-rose-600 font-medium'
          }`}
        >
          {error}
        </p>
      )}

      {result && !result.verified && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] ${
            variant === 'dark'
              ? 'border-rose-400/30 bg-rose-500/15 text-rose-200'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{result.message}</span>
        </div>
      )}

      <p
        className={`text-[11px] pl-3 ${
          variant === 'dark' ? 'text-[#D9CEBD]/75' : 'text-[#9C8E7D]'
        }`}
      >
        Phone number only · Our design advisor calls you back &amp; handles the rest.
      </p>
    </form>
  );
};
