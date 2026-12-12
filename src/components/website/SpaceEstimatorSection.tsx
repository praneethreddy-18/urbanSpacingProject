import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BedDouble,
  Briefcase,
  CheckCircle2,
  ChefHat,
  Home,
  Loader2,
  PhoneCall,
  ShieldCheck,
  SlidersHorizontal,
  Sofa,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LUXURY_EASE, RevealBlock } from '@/components/common/MotionReveal';
import { SafeImage } from '@/components/common/SafeImage';
import { isGoogleScriptConfigured } from '@/config/environment';
import {
  GoogleSheetsSubmissionResult,
  submitPhoneCallbackToGoogleSheets,
} from '@/services/googleSheetsService';

const SCOPES = [
  {
    id: 'full-home',
    label: 'Full Home Interiors',
    icon: Home,
    basePerSqFt: 1650,
    timeline: '8–12 Weeks',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'kitchen',
    label: 'Modular Kitchen',
    icon: ChefHat,
    basePerSqFt: 2100,
    timeline: '4–6 Weeks',
    image:
      'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'living',
    label: 'Living Room Design',
    icon: Sofa,
    basePerSqFt: 1450,
    timeline: '4–7 Weeks',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'bedroom',
    label: 'Bedroom Design',
    icon: BedDouble,
    basePerSqFt: 1400,
    timeline: '4–6 Weeks',
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'office',
    label: 'Office Interiors',
    icon: Briefcase,
    basePerSqFt: 1750,
    timeline: '6–10 Weeks',
    image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85',
  },
] as const;

const FINISH_TIERS = [
  {
    id: 'essential',
    name: 'Essential Elegance',
    multiplier: 0.85,
    spec: 'BWR Marine Ply · Matte Laminates · Quartz Counters',
    swatches: ['#FAF8F5', '#D9CEBD', '#7A7267'],
  },
  {
    id: 'signature',
    name: 'Signature Atelier',
    multiplier: 1.15,
    spec: 'Fluted Oak Veneer · German Blum Hardware · Recessed Cove LED',
    swatches: ['#EAE2D6', '#8A6240', '#9A7B4F'],
  },
  {
    id: 'bespoke',
    name: 'Bespoke Architectural',
    multiplier: 1.5,
    spec: 'Italian Marble · FENIX NTM · Brushed Brass & Smart Automation',
    swatches: ['#F4EFE6', '#B08D57', '#1F1D1B'],
  },
] as const;

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function mapEstimateToBudgetBand(lakhsMid: number): string {
  if (lakhsMid < 5) return 'Below ₹5 Lakhs';
  if (lakhsMid <= 10) return '₹5–10 Lakhs';
  if (lakhsMid <= 20) return '₹10–20 Lakhs';
  if (lakhsMid <= 30) return '₹20–30 Lakhs';
  if (lakhsMid <= 50) return '₹30–50 Lakhs';
  return 'Above ₹50 Lakhs';
}

export const SpaceEstimatorSection: React.FC = () => {
  const { showToast, openJourneyModal } = useApp();

  const [scopeId, setScopeId] = useState<string>('full-home');
  const [areaSqFt, setAreaSqFt] = useState<number>(1850);
  const [tierId, setTierId] = useState<string>('signature');

  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const inFlightRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<GoogleSheetsSubmissionResult | null>(null);

  const selectedScope = SCOPES.find((s) => s.id === scopeId) || SCOPES[0];
  const selectedTier = FINISH_TIERS.find((t) => t.id === tierId) || FINISH_TIERS[1];

  const estimate = useMemo(() => {
    const effectiveArea =
      selectedScope.id === 'kitchen' || selectedScope.id === 'bedroom'
        ? Math.min(areaSqFt, 900)
        : areaSqFt;
    const mid = (effectiveArea * selectedScope.basePerSqFt * selectedTier.multiplier) / 100000;
    const minL = Math.max(2.5, Math.round(mid * 0.88 * 10) / 10);
    const maxL = Math.round(mid * 1.12 * 10) / 10;
    return {
      minL,
      maxL,
      budgetBand: mapEstimateToBudgetBand(mid),
    };
  }, [areaSqFt, selectedScope, selectedTier]);

  const sheetsConnected = isGoogleScriptConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const cleaned = phone.replace(/\D/g, '').replace(/^91/, '');
    if (!INDIAN_MOBILE_REGEX.test(cleaned)) {
      setPhoneError('Enter a valid 10-digit Indian mobile number');
      return;
    }

    setPhoneError('');
    inFlightRef.current = true;
    setSubmitting(true);
    setResult(null);

    try {
      const res = await submitPhoneCallbackToGoogleSheets({
        phone: cleaned,
        projectType: selectedScope.label,
        budgetRange: estimate.budgetBand,
        message: `Space Explorer Callback: ${areaSqFt.toLocaleString('en-IN')} sq.ft · ${selectedTier.name} (${selectedTier.spec}) · Indicative ₹${estimate.minL}L – ₹${estimate.maxL}L`,
        leadSource: 'Space Estimator (Phone Only)',
        websiteUrl: honeypot,
      });

      setResult(res);

      if (res.verified) {
        showToast(
          'Callback & Estimate Saved',
          `Reference ${res.leadId} sent to Urban Spacing team. Expect a call shortly.`,
          'success'
        );
        setPhone('');
      } else {
        showToast(
          res.status === 'duplicate' ? 'Already Received' : 'Submission Not Confirmed',
          res.message,
          res.status === 'unconfigured' || res.status === 'duplicate' ? 'warning' : 'error'
        );
      }
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Interactive Space &amp; Investment Studio
          </span>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
            Explore Your Scope &amp;{' '}
            <span className="italic text-[#9A7B4F]">Get an Instant Estimate</span>
          </h2>
        </div>
        <p className="max-w-md text-sm text-[#4A453F] leading-relaxed">
          Customize your space type, area, and finish tier—then leave just your phone number and our design team handles the rest.
        </p>
      </RevealBlock>

      <RevealBlock delay={0.1}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 Columns: Interactive Explorer */}
          <div className="lg:col-span-7 rounded-[2rem] border border-[#EAE2D6] bg-white p-6 sm:p-8 shadow-luxury flex flex-col justify-between space-y-7">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
                01 · Select Interior Scope
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {SCOPES.map((s) => {
                  const Icon = s.icon;
                  const active = s.id === scopeId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setScopeId(s.id)}
                      className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-3.5 text-center transition ${
                        active
                          ? 'border-[#1F1D1B] bg-[#1F1D1B] text-[#FAF8F5] shadow-md'
                          : 'border-[#EAE2D6] bg-[#FAF8F5]/70 text-[#4A453F] hover:border-[#9A7B4F]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-[#C9A978]' : 'text-[#9A7B4F]'}`} />
                      <span className="text-[11px] font-semibold leading-tight">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAE2D6] bg-[#FAF8F5] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4A453F]">
                  02 · Approximate Carpet Area
                </span>
                <span className="font-serif text-2xl font-semibold text-[#1F1D1B]">
                  {areaSqFt.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-sans text-[#9A7B4F]">sq.ft</span>
                </span>
              </div>
              <input
                type="range"
                min={400}
                max={5000}
                step={50}
                value={areaSqFt}
                onChange={(e) => setAreaSqFt(Number(e.target.value))}
                className="w-full accent-[#9A7B4F] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-[#9C8E7D]">
                <span>400 sq.ft</span>
                <span>2,500 sq.ft</span>
                <span>5,000 sq.ft</span>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
                03 · Select Material &amp; Finish Tier
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {FINISH_TIERS.map((tier) => {
                  const active = tier.id === tierId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setTierId(tier.id)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-[#1F1D1B] bg-[#1F1D1B] text-white shadow-md'
                          : 'border-[#EAE2D6] bg-white text-[#1F1D1B] hover:border-[#9A7B4F]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        {tier.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-3 w-3 rounded-full border border-white/30"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <div className="font-serif text-lg font-semibold">{tier.name}</div>
                      <p
                        className={`mt-1 text-[11px] leading-relaxed ${
                          active ? 'text-[#D9CEBD]' : 'text-[#4A453F]'
                        }`}
                      >
                        {tier.spec}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div
              key={`${scopeId}-${tierId}-${areaSqFt}`}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              className="relative overflow-hidden rounded-2xl bg-[#F4EFE6] border border-[#D9CEBD] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="hidden sm:block h-16 w-20 overflow-hidden rounded-xl border border-[#D9CEBD] shrink-0">
                  <SafeImage
                    src={selectedScope.image}
                    alt={selectedScope.label}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A7B4F]">
                    Indicative Turnkey Investment
                  </span>
                  <div className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1D1B]">
                    ₹{estimate.minL}L – ₹{estimate.maxL}L
                  </div>
                  <div className="text-xs text-[#4A453F]">
                    Estimated Execution: <strong>{selectedScope.timeline}</strong> ·{' '}
                    {selectedTier.name}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={openJourneyModal}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7B4F] hover:underline self-start sm:self-center shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Full 6-Step Brief →
              </button>
            </motion.div>
          </div>

          {/* Right 5 Columns: Phone-Only Instant Callback Card */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-5 rounded-[2rem] border border-[#C9A978]/40 bg-[#1F1D1B] p-6 sm:p-8 text-[#FAF8F5] shadow-luxury flex flex-col justify-between space-y-6"
          >
            <div className="space-y-3 border-b border-white/10 pb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C9A978]">
                  Instant Callback · 1 Field Only
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    sheetsConnected
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                  }`}
                >
                  {sheetsConnected ? 'Live Sheet Sync' : 'Setup Pending'}
                </span>
              </div>
              <h3 className="font-serif text-3xl sm:text-4xl font-medium text-white leading-tight">
                Leave Your Number, We Handle Everything Else
              </h3>
              <p className="text-xs leading-relaxed text-[#D9CEBD]/85">
                No lengthy forms. Our senior design advisor receives your explored scope (
                <strong>{selectedScope.label}</strong> · {areaSqFt} sq.ft · {selectedTier.name}) and calls you back.
              </p>
            </div>

            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="space-y-4">
              {result?.verified && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-xs text-emerald-100">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      Callback Registered · <span className="font-mono">{result.leadId}</span>
                    </p>
                    <p className="mt-0.5 text-emerald-200/85">
                      Your mobile number and estimate have been saved for our team to call you back shortly.
                    </p>
                  </div>
                </div>
              )}

              {result && !result.verified && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/15 p-3.5 text-xs text-rose-100">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{result.message}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A978] mb-2">
                  Your Mobile Number *
                </label>
                <div className="flex overflow-hidden rounded-2xl border border-white/20 bg-white/5 focus-within:border-[#C9A978]">
                  <span className="flex items-center border-r border-white/15 bg-white/5 px-4 text-sm font-semibold text-[#C9A978]">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    disabled={submitting}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/[^\d]/g, ''));
                      if (phoneError) setPhoneError('');
                    }}
                    placeholder="99029 21099"
                    className="w-full bg-transparent px-4 py-3.5 text-base text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                {phoneError && <p className="mt-1.5 text-xs text-rose-400">{phoneError}</p>}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-xs text-[#D9CEBD]">
                <div className="font-semibold text-white">What happens next:</div>
                <p>1. Your number + selected estimate sync instantly to our studio sheet.</p>
                <p>2. Our advisor calls you within 30 mins to discuss floor plans &amp; material samples.</p>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#B08D57] px-6 py-4 text-xs font-semibold uppercase tracking-widest text-[#1F1D1B] hover:bg-[#C9A978] disabled:opacity-60 transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Requesting Call...
                  </>
                ) : (
                  <>
                    <PhoneCall className="w-4 h-4" />
                    Request Free Callback &amp; BOQ
                  </>
                )}
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#9C8E7D]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C9A978]" />
                By submitting, you consent to receive a consultation call from Urban Spacing Interiors.
              </div>
            </div>
          </form>
        </div>
      </RevealBlock>
    </section>
  );
};
