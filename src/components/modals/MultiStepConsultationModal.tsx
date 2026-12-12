import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Bath,
    BedDouble,
    Briefcase,
    Building,
    Building2,
    Calendar,
    Check,
    CheckCircle2,
    ChefHat,
    Clock,
    Download,
    Edit3,
    FileSpreadsheet,
    Hammer,
    Home,
    LampCeiling,
    Loader2,
    Mail,
    MessageCircle,
    Paintbrush,
    Phone,
    ShieldCheck,
    Sofa,
    Sparkles,
    Store,
    Wallet,
    X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LUXURY_EASE } from '@/components/common/MotionReveal';
import {
    MultiStepEnquiryState,
    PowerAutomateExcelResult,
    downloadSingleEnquiryExcelRow,
    submitMultiStepEnquiryToExcel,
} from '@/services/excelPowerAutomateService';
import { isPowerAutomateConfigured } from '@/config/environment';

const INITIAL_STATE: MultiStepEnquiryState = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    propertyType: '',
    projectLocation: '',
    propertySize: '',
    bedrooms: '3 BHK',
    possessionStatus: '',
    estimatedBudget: '',
    interiorRequirements: [],
    preferredStyle: '',
    expectedStartDate: '',
    additionalRequirements: '',
    preferredContactMethod: 'Phone Call',
    preferredContactTime: 'Morning (10 AM – 1 PM)',
};

const PROPERTY_TYPES = [
    { label: 'Apartment', icon: Building2 },
    { label: 'Independent House', icon: Home },
    { label: 'Villa', icon: Building },
    { label: 'Office', icon: Briefcase },
    { label: 'Commercial Space', icon: Store },
] as const;

const BEDROOM_OPTIONS = ['Studio / N/A', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '5+ BHK'] as const;

const POSSESSION_STATUSES = [
    'Ready to Move',
    'Under Construction',
    'Planning to Purchase',
] as const;

const BUDGET_OPTIONS = [
    { label: 'Below ₹5 Lakhs', hint: 'Single room / modular focus' },
    { label: '₹5–10 Lakhs', hint: 'Compact apartment essentials' },
    { label: '₹10–20 Lakhs', hint: 'Complete 2–3 BHK turnkey' },
    { label: '₹20–30 Lakhs', hint: 'Premium finishes & veneer work' },
    { label: '₹30–50 Lakhs', hint: 'Luxury residence / villa spec' },
    { label: 'Above ₹50 Lakhs', hint: 'Bespoke architectural estate' },
    { label: 'Not Yet Decided', hint: 'Help me estimate my budget' },
] as const;

const INTERIOR_REQUIREMENTS = [
    { label: 'Floor Plans', icon: Home },
    { label: 'Furniture Layouts', icon: Sofa },
    { label: '3D Visualisations', icon: Sparkles },
    { label: 'Production Drawings', icon: Hammer },
    { label: 'False Ceiling Designs', icon: LampCeiling },
    { label: 'Modular Kitchen', icon: ChefHat },
    { label: 'Bedroom & Wardrobes', icon: BedDouble },
    { label: 'Bathroom Interior Design', icon: Bath },
    { label: 'Office Interior Design', icon: Briefcase },
    { label: 'Custom Turnkey Design', icon: Paintbrush },
] as const;

const STYLE_OPTIONS = [
    'Modern',
    'Contemporary',
    'Minimalist',
    'Luxury',
    'Traditional',
    'Scandinavian',
    'Not Sure',
] as const;

const START_TIMELINES = [
    'Immediately',
    'Within 1 Month',
    'Within 3 Months',
    'Within 6 Months',
    'Just Exploring',
] as const;

const CONTACT_METHODS = [
    { label: 'Phone Call', icon: Phone },
    { label: 'WhatsApp', icon: MessageCircle },
    { label: 'Email', icon: Mail },
] as const;

const CONTACT_TIMES = [
    'Morning (10 AM – 1 PM)',
    'Afternoon (1 PM – 4 PM)',
    'Evening (4 PM – 7 PM)',
    'Anytime',
] as const;

const STEP_TITLES: Record<number, { eyebrow: string; title: string; subtitle: string }> = {
    1: {
        eyebrow: '01 · Personal Dossier',
        title: "Let's Get to Know You",
        subtitle: 'Share your primary contact details so our design concierge can assist you.',
    },
    2: {
        eyebrow: '02 · Spatial Profile',
        title: 'Tell Us About Your Space',
        subtitle: 'Understanding your property layout helps us prepare accurate spatial ideas.',
    },
    3: {
        eyebrow: '03 · Investment Allocation',
        title: "What's Your Estimated Budget?",
        subtitle: 'Select the investment range you are comfortable planning for this commission.',
    },
    4: {
        eyebrow: '04 · Aesthetic & Scope',
        title: 'What Are You Looking For?',
        subtitle: 'Choose one or more interior scopes, your preferred aesthetic, and timeline.',
    },
    5: {
        eyebrow: '05 · Studio Notes',
        title: 'Share Your Ideas',
        subtitle: 'Add specific notes and let us know the best way and time to reach you.',
    },
    6: {
        eyebrow: '06 · Final Review',
        title: 'Review & Submit Your Enquiry',
        subtitle: 'Verify your brief below before we register your single enquiry record.',
    },
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export const MultiStepConsultationModal: React.FC = () => {
    const { journeyModalOpen, closeJourneyModal, showToast } = useApp();

    const [step, setStep] = useState<number>(1);
    const [direction, setDirection] = useState<1 | -1>(1);
    const [form, setForm] = useState<MultiStepEnquiryState>(INITIAL_STATE);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [excelResult, setExcelResult] = useState<PowerAutomateExcelResult | null>(null);
    const inFlightRef = useRef(false);

    const hasEnteredData =
        form.firstName.trim() !== '' ||
        form.email.trim() !== '' ||
        form.phone.trim() !== '' ||
        form.propertyType !== '' ||
        form.projectLocation.trim() !== '' ||
        form.estimatedBudget !== '' ||
        form.interiorRequirements.length > 0 ||
        form.additionalRequirements.trim() !== '';

    const updateField = <K extends keyof MultiStepEnquiryState>(
        key: K,
        value: MultiStepEnquiryState[K]
    ) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        if (errors[key]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[key];
                return next;
            });
        }
    };

    const toggleRequirement = (item: string) => {
        setForm((prev) => {
            const exists = prev.interiorRequirements.includes(item);
            const next = exists
                ? prev.interiorRequirements.filter((x) => x !== item)
                : [...prev.interiorRequirements, item];
            return { ...prev, interiorRequirements: next };
        });
        if (errors.interiorRequirements) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next.interiorRequirements;
                return next;
            });
        }
    };

    const validateStep = (targetStep: number): boolean => {
        const e: Record<string, string> = {};

        if (targetStep === 1) {
            if (form.firstName.trim().length < 2) e.firstName = 'First name is required';
            if (!EMAIL_REGEX.test(form.email.trim())) e.email = 'Enter a valid email address';
            const cleanedDigits = form.phone.replace(/\D/g, '').replace(/^91/, '');
            if (!INDIAN_MOBILE_REGEX.test(cleanedDigits)) {
                e.phone = 'Enter a valid 10-digit Indian mobile number';
            }
        }

        if (targetStep === 2) {
            if (!form.propertyType) e.propertyType = 'Please select a property type';
            if (form.projectLocation.trim().length < 2) e.projectLocation = 'Enter project city/location';
            if (form.propertySize.trim().length < 2) e.propertySize = 'Enter approximate size in sq.ft';
            if (!form.possessionStatus) e.possessionStatus = 'Select possession status';
        }

        if (targetStep === 3) {
            if (!form.estimatedBudget) e.estimatedBudget = 'Please select an estimated budget';
        }

        if (targetStep === 4) {
            if (form.interiorRequirements.length === 0) {
                e.interiorRequirements = 'Select at least one interior requirement';
            }
            if (!form.preferredStyle) e.preferredStyle = 'Select a preferred interior style';
            if (!form.expectedStartDate) e.expectedStartDate = 'Select expected project start date';
        }

        if (targetStep === 5) {
            if (!form.preferredContactMethod) e.preferredContactMethod = 'Select a contact method';
        }

        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const goToStep = (nextStep: number) => {
        setDirection(nextStep >= step ? 1 : -1);
        setStep(nextStep);
        setErrors({});
    };

    const handleContinue = () => {
        if (!validateStep(step)) return;
        goToStep(Math.min(6, step + 1));
    };

    const handleBack = () => {
        goToStep(Math.max(1, step - 1));
    };

    const handleRequestClose = () => {
        if (excelResult?.verified) {
            handleForceClose();
            return;
        }
        if (hasEnteredData) {
            setShowDiscardConfirm(true);
        } else {
            closeJourneyModal();
        }
    };

    const handleForceClose = () => {
        setShowDiscardConfirm(false);
        closeJourneyModal();
        if (excelResult?.verified) {
            setForm(INITIAL_STATE);
            setStep(1);
            setExcelResult(null);
        }
    };

    const handleFinalSubmit = async () => {
        if (inFlightRef.current) return;
        for (let s = 1; s <= 5; s++) {
            if (!validateStep(s)) {
                goToStep(s);
                showToast('Please complete required fields', `Check Step ${s} before submitting.`, 'warning');
                return;
            }
        }

        inFlightRef.current = true;
        setSubmitting(true);
        setExcelResult(null);

        try {
            const result = await submitMultiStepEnquiryToExcel(form);
            setExcelResult(result);

            if (result.verified) {
                showToast(
                    'Enquiry Submitted to Excel',
                    `Single record ${result.enquiryId} saved successfully.`,
                    'success'
                );
            } else if (result.status === 'unconfigured') {
                showToast(
                    'Excel Endpoint Not Configured',
                    'Add VITE_POWER_AUTOMATE_URL in .env, or download the 19-column .xlsx copy.',
                    'warning'
                );
            } else {
                showToast('Submission Failed', result.message, 'error');
            }
        } finally {
            inFlightRef.current = false;
            setSubmitting(false);
        }
    };

    const progressPct = Math.round((step / 6) * 100);
    const meta = STEP_TITLES[step];
    const powerAutomateReady = isPowerAutomateConfigured();

    return (
        <AnimatePresence>
            {journeyModalOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 backdrop-blur-md p-3 sm:p-6"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 14 }}
                        transition={{ duration: 0.55, ease: LUXURY_EASE }}
                        className="relative flex w-full max-w-3xl max-h-[92vh] flex-col overflow-hidden rounded-[2rem] border border-[#D9CEBD]/60 bg-[#FAF8F5] shadow-2xl"
                    >
                        {/* Midnight Navy & Champagne Gold Atelier Header */}
                        <div className="bg-[#0F172A] px-6 sm:px-8 py-6 text-white shrink-0 border-b border-[#C9A978]/25">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A978]">
                                        {excelResult?.verified ? 'Enquiry Confirmed' : meta.eyebrow}
                                    </span>
                                    <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-white">
                                        {excelResult?.verified ? 'Submission Complete' : meta.title}
                                    </h2>
                                    {!excelResult?.verified && (
                                        <p className="mt-1.5 text-xs sm:text-sm text-slate-300">{meta.subtitle}</p>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleRequestClose}
                                    className="rounded-full border border-white/15 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition"
                                    aria-label="Close consultation modal"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                                        {!excelResult?.verified && (
                                            <div className="mt-5 space-y-2">
                                                <div className="flex items-center justify-between text-[11px] text-slate-300">
                                                    <span className="tracking-wider uppercase text-[10px]">
                                                        Step <strong className="text-white">{step}</strong> of 6
                                                    </span>
                                                    <span className="font-mono text-[#C9A978]">{progressPct}%</span>
                                                </div>
                                                <div className="h-[3px] w-full overflow-hidden rounded-full bg-slate-800">
                                                    <motion.div
                                                        initial={false}
                                                        animate={{ width: `${progressPct}%` }}
                                                        transition={{ duration: 0.55, ease: LUXURY_EASE }}
                                                        className="h-full rounded-full bg-gradient-to-r from-[#9A7B4F] via-[#C9A978] to-[#EAE2D6]"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Scrollable Body */}
                                    <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-[#FAF8F5]">
                                        {excelResult?.verified ? (
                                            <motion.div
                                                initial={{ opacity: 0, y: 16 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.6, ease: LUXURY_EASE }}
                                                className="mx-auto max-w-xl py-4 text-center space-y-6"
                                            >
                                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                    <CheckCircle2 className="h-9 w-9" />
                                                </div>
                                                <div className="space-y-2">
                                                    <span className="inline-block rounded-full bg-[#0F172A] px-4 py-1 text-xs font-semibold text-[#C9A978]">
                                                        Enquiry ID: <span className="font-mono">{excelResult.enquiryId}</span>
                                                    </span>
                                                    <h3 className="font-serif text-3xl font-medium text-[#0F172A] leading-snug">
                                                        Thank You! Your Interior Design Enquiry Has Been Submitted Successfully. Our Design Team Will Contact You Soon.
                                                    </h3>
                                                    <p className="text-sm text-[#4A453F]">
                                                        Recorded on {excelResult.submissionDate} as one unified row in Excel with status <strong>New</strong>.
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => downloadSingleEnquiryExcelRow(excelResult.row)}
                                                        className="inline-flex items-center gap-2 rounded-full border border-[#D9CEBD] bg-white px-5 py-2.5 text-xs font-semibold text-[#0F172A] hover:border-[#9A7B4F] transition"
                                                    >
                                                        <Download className="w-4 h-4 text-[#9A7B4F]" />
                                                        Download Excel Copy (.xlsx)
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleForceClose}
                                                        className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-7 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
                                                    >
                                                        Done
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ) : (
                                            <AnimatePresence mode="wait" custom={direction}>
                                                <motion.div
                                                    key={step}
                                                    initial={{ opacity: 0, x: direction * 24 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: direction * -24 }}
                                                    transition={{ duration: 0.42, ease: LUXURY_EASE }}
                                                    className="space-y-5"
                                                >
                                                    {/* STEP 1: PERSONAL INFORMATION */}
                                                    {step === 1 && (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                    First Name <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={form.firstName}
                                                                    onChange={(e) => updateField('firstName', e.target.value)}
                                                                    placeholder="e.g., Aarav"
                                                                    className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#0F172A] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/10"
                                                                />
                                                                {errors.firstName && (
                                                                    <p className="mt-1 text-xs text-rose-600">{errors.firstName}</p>
                                                                )}
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                    Last Name <span className="text-[#9C8E7D] font-normal">(Optional)</span>
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={form.lastName}
                                                                    onChange={(e) => updateField('lastName', e.target.value)}
                                                                    placeholder="e.g., Kulkarni"
                                                                    className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#0F172A] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/10"
                                                                />
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                    Email Address <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <input
                                                                    type="email"
                                                                    value={form.email}
                                                                    onChange={(e) => updateField('email', e.target.value)}
                                                                    placeholder="name@example.com"
                                                                    className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#0F172A] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/10"
                                                                />
                                                                {errors.email && (
                                                                    <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                                                                )}
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                    Phone Number <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <div className="flex overflow-hidden rounded-xl border border-[#D9CEBD] bg-white focus-within:border-[#0F172A] focus-within:ring-2 focus-within:ring-[#0F172A]/10">
                                                                    <span className="flex items-center border-r border-[#EAE2D6] bg-[#F4EFE6] px-3.5 text-sm font-semibold text-[#0F172A]">
                                                                        +91
                                                                    </span>
                                                                    <input
                                                                        type="tel"
                                                                        maxLength={10}
                                                                        value={form.phone}
                                                                        onChange={(e) =>
                                                                            updateField('phone', e.target.value.replace(/[^\d]/g, ''))
                                                                        }
                                                                        placeholder="98490 24680"
                                                                        className="w-full px-3.5 py-3 text-sm text-[#0F172A] focus:outline-none"
                                                                    />
                                                                </div>
                                                                {errors.phone && (
                                                                    <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* STEP 2: PROPERTY INFORMATION */}
                                                    {step === 2 && (
                                                        <div className="space-y-5">
                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-2">
                                                                    Property Type <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                                                                    {PROPERTY_TYPES.map((item) => {
                                                                        const Icon = item.icon;
                                                                        const selected = form.propertyType === item.label;
                                                                        return (
                                                                            <button
                                                                                key={item.label}
                                                                                type="button"
                                                                                onClick={() => updateField('propertyType', item.label)}
                                                                                className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-3.5 text-center transition ${selected
                                                                                    ? 'border-[#0F172A] bg-[#0F172A] text-white shadow-md'
                                                                                    : 'border-[#D9CEBD] bg-white text-[#1F1D1B] hover:border-[#9A7B4F]'
                                                                                    }`}
                                                                            >
                                                                                <Icon
                                                                                    className={`w-5 h-5 ${selected ? 'text-[#C9A978]' : 'text-[#9A7B4F]'
                                                                                        }`}
                                                                                />
                                                                                <span className="text-xs font-semibold leading-tight">
                                                                                    {item.label}
                                                                                </span>
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                {errors.propertyType && (
                                                                    <p className="mt-1 text-xs text-rose-600">{errors.propertyType}</p>
                                                                )}
                                                            </div>

                                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                                <div>
                                                                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                        Project Location / City <span className="text-[#9A7B4F]">*</span>
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={form.projectLocation}
                                                                        onChange={(e) => updateField('projectLocation', e.target.value)}
                                                                        placeholder="e.g., Jubilee Hills, Hyderabad"
                                                                        className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#0F172A] focus:outline-none"
                                                                    />
                                                                    {errors.projectLocation && (
                                                                        <p className="mt-1 text-xs text-rose-600">{errors.projectLocation}</p>
                                                                    )}
                                                                </div>

                                                                <div>
                                                                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                        Property Size (Sq. Ft) <span className="text-[#9A7B4F]">*</span>
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={form.propertySize}
                                                                        onChange={(e) => updateField('propertySize', e.target.value)}
                                                                        placeholder="e.g., 2,400 sq.ft"
                                                                        className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#0F172A] focus:outline-none"
                                                                    />
                                                                    {errors.propertySize && (
                                                                        <p className="mt-1 text-xs text-rose-600">{errors.propertySize}</p>
                                                                    )}
                                                                </div>

                                                                <div>
                                                                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                        Number of Bedrooms
                                                                    </label>
                                                                    <select
                                                                        value={form.bedrooms}
                                                                        onChange={(e) => updateField('bedrooms', e.target.value)}
                                                                        className="w-full rounded-xl border border-[#D9CEBD] bg-white px-3.5 py-2.5 text-sm focus:border-[#0F172A] focus:outline-none"
                                                                    >
                                                                        {BEDROOM_OPTIONS.map((b) => (
                                                                            <option key={b} value={b}>
                                                                                {b}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                </div>
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-2">
                                                                    Possession Status <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                                    {POSSESSION_STATUSES.map((status) => {
                                                                        const selected = form.possessionStatus === status;
                                                                        return (
                                                                            <button
                                                                                key={status}
                                                                                type="button"
                                                                                onClick={() => updateField('possessionStatus', status)}
                                                                                className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${selected
                                                                                    ? 'border-[#0F172A] bg-[#0F172A] text-[#C9A978]'
                                                                                    : 'border-[#D9CEBD] bg-white text-[#1F1D1B] hover:border-[#9A7B4F]'
                                                                                    }`}
                                                                            >
                                                                                {status}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                {errors.possessionStatus && (
                                                                    <p className="mt-1 text-xs text-rose-600">{errors.possessionStatus}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* STEP 3: BUDGET INFORMATION */}
                                                    {step === 3 && (
                                                        <div>
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                {BUDGET_OPTIONS.map((item) => {
                                                                    const selected = form.estimatedBudget === item.label;
                                                                    return (
                                                                        <button
                                                                            key={item.label}
                                                                            type="button"
                                                                            onClick={() => updateField('estimatedBudget', item.label)}
                                                                            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${selected
                                                                                ? 'border-[#0F172A] bg-[#0F172A] text-white shadow-md'
                                                                                : 'border-[#D9CEBD] bg-white hover:border-[#9A7B4F]'
                                                                                }`}
                                                                        >
                                                                            <div className="flex items-center gap-3">
                                                                                <div
                                                                                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${selected
                                                                                        ? 'bg-[#C9A978] text-[#0F172A]'
                                                                                        : 'bg-[#F4EFE6] text-[#9A7B4F]'
                                                                                        }`}
                                                                                >
                                                                                    <Wallet className="w-4 h-4" />
                                                                                </div>
                                                                                <div>
                                                                                    <div
                                                                                        className={`text-sm font-bold ${selected ? 'text-white' : 'text-[#1F1D1B]'
                                                                                            }`}
                                                                                    >
                                                                                        {item.label}
                                                                                    </div>
                                                                                    <div
                                                                                        className={`text-[11px] ${selected ? 'text-slate-300' : 'text-[#9C8E7D]'
                                                                                            }`}
                                                                                    >
                                                                                        {item.hint}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            {selected && <Check className="w-5 h-5 text-[#C9A978] shrink-0" />}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                            {errors.estimatedBudget && (
                                                                <p className="mt-2 text-xs text-rose-600">{errors.estimatedBudget}</p>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* STEP 4: INTERIOR DESIGN REQUIREMENTS */}
                                                    {step === 4 && (
                                                        <div className="space-y-5">
                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-2">
                                                                    Select Requirements (Multiple Allowed){' '}
                                                                    <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                                                    {INTERIOR_REQUIREMENTS.map((req) => {
                                                                        const Icon = req.icon;
                                                                        const selected = form.interiorRequirements.includes(req.label);
                                                                        return (
                                                                            <button
                                                                                key={req.label}
                                                                                type="button"
                                                                                onClick={() => toggleRequirement(req.label)}
                                                                                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-semibold transition ${selected
                                                                                    ? 'border-[#0F172A] bg-[#0F172A] text-white shadow-sm'
                                                                                    : 'border-[#D9CEBD] bg-white text-[#1F1D1B] hover:border-[#9A7B4F]'
                                                                                    }`}
                                                                            >
                                                                                <Icon
                                                                                    className={`w-4 h-4 shrink-0 ${selected ? 'text-[#C9A978]' : 'text-[#9A7B4F]'
                                                                                        }`}
                                                                                />
                                                                                <span className="leading-tight">{req.label}</span>
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                {errors.interiorRequirements && (
                                                                    <p className="mt-1 text-xs text-rose-600">
                                                                        {errors.interiorRequirements}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-2">
                                                                    Preferred Interior Style <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {STYLE_OPTIONS.map((style) => {
                                                                        const selected = form.preferredStyle === style;
                                                                        return (
                                                                            <button
                                                                                key={style}
                                                                                type="button"
                                                                                onClick={() => updateField('preferredStyle', style)}
                                                                                className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${selected
                                                                                    ? 'border-[#0F172A] bg-[#0F172A] text-[#C9A978]'
                                                                                    : 'border-[#D9CEBD] bg-white text-[#4A453F] hover:border-[#9A7B4F]'
                                                                                    }`}
                                                                            >
                                                                                {style}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                {errors.preferredStyle && (
                                                                    <p className="mt-1 text-xs text-rose-600">{errors.preferredStyle}</p>
                                                                )}
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-2">
                                                                    Expected Project Start Date <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {START_TIMELINES.map((tl) => {
                                                                        const selected = form.expectedStartDate === tl;
                                                                        return (
                                                                            <button
                                                                                key={tl}
                                                                                type="button"
                                                                                onClick={() => updateField('expectedStartDate', tl)}
                                                                                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition ${selected
                                                                                    ? 'border-[#9A7B4F] bg-[#9A7B4F] text-white'
                                                                                    : 'border-[#D9CEBD] bg-white text-[#4A453F] hover:border-[#9A7B4F]'
                                                                                    }`}
                                                                            >
                                                                                <Calendar className="w-3 h-3" />
                                                                                {tl}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                {errors.expectedStartDate && (
                                                                    <p className="mt-1 text-xs text-rose-600">
                                                                        {errors.expectedStartDate}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* STEP 5: ADDITIONAL REQUIREMENTS */}
                                                    {step === 5 && (
                                                        <div className="space-y-5">
                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                    Additional Requirements / Description{' '}
                                                                    <span className="text-[#9C8E7D] font-normal">(Optional)</span>
                                                                </label>
                                                                <textarea
                                                                    rows={4}
                                                                    value={form.additionalRequirements}
                                                                    onChange={(e) =>
                                                                        updateField('additionalRequirements', e.target.value)
                                                                    }
                                                                    placeholder="Share any specific ideas, material preferences, pooja unit / home theatre needs, or possession details..."
                                                                    className="w-full rounded-2xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#0F172A] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/10"
                                                                />
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-2">
                                                                    Preferred Contact Method <span className="text-[#9A7B4F]">*</span>
                                                                </label>
                                                                <div className="grid grid-cols-3 gap-3">
                                                                    {CONTACT_METHODS.map((m) => {
                                                                        const Icon = m.icon;
                                                                        const selected = form.preferredContactMethod === m.label;
                                                                        return (
                                                                            <button
                                                                                key={m.label}
                                                                                type="button"
                                                                                onClick={() => updateField('preferredContactMethod', m.label)}
                                                                                className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-xs font-semibold transition ${selected
                                                                                    ? 'border-[#0F172A] bg-[#0F172A] text-white shadow-md'
                                                                                    : 'border-[#D9CEBD] bg-white text-[#1F1D1B] hover:border-[#9A7B4F]'
                                                                                    }`}
                                                                            >
                                                                                <Icon
                                                                                    className={`w-5 h-5 ${selected ? 'text-[#C9A978]' : 'text-[#9A7B4F]'
                                                                                        }`}
                                                                                />
                                                                                {m.label}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>

                                                            <div>
                                                                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A453F] mb-1.5">
                                                                    Preferred Contact Time{' '}
                                                                    <span className="text-[#9C8E7D] font-normal">(Optional)</span>
                                                                </label>
                                                                <div className="relative">
                                                                    <Clock className="w-4 h-4 text-[#9A7B4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                                                    <select
                                                                        value={form.preferredContactTime}
                                                                        onChange={(e) => updateField('preferredContactTime', e.target.value)}
                                                                        className="w-full rounded-xl border border-[#D9CEBD] bg-white pl-10 pr-4 py-3 text-sm focus:border-[#0F172A] focus:outline-none"
                                                                    >
                                                                        {CONTACT_TIMES.map((t) => (
                                                                            <option key={t} value={t}>
                                                                                {t}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* STEP 6: REVIEW AND SUBMIT */}
                                                    {step === 6 && (
                                                        <div className="space-y-4">
                                                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9CEBD] bg-white px-4 py-2.5 text-xs">
                                                                <span className="inline-flex items-center gap-1.5 text-[#4A453F]">
                                                                    <ShieldCheck className="w-4 h-4 text-[#9A7B4F]" />
                                                                    Submits as <strong>1 single 19-column row</strong> in Excel
                                                                </span>
                                                                <span
                                                                    className={`font-semibold ${powerAutomateReady ? 'text-emerald-700' : 'text-amber-700'
                                                                        }`}
                                                                >
                                                                    {powerAutomateReady
                                                                        ? 'Power Automate Connected'
                                                                        : 'Endpoint Not Configured (.env)'}
                                                                </span>
                                                            </div>

                                                            {excelResult && !excelResult.verified && (
                                                                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900 space-y-2.5">
                                                                    <div className="flex items-start gap-2.5">
                                                                        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                                                                        <div>
                                                                            <p className="font-semibold">
                                                                                {excelResult.status === 'unconfigured'
                                                                                    ? 'Excel Online Endpoint Not Configured Yet'
                                                                                    : 'Excel Submission Failed'}
                                                                            </p>
                                                                            <p className="mt-0.5 text-rose-800/90">{excelResult.message}</p>
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => downloadSingleEnquiryExcelRow(excelResult.row)}
                                                                        className="inline-flex items-center gap-1.5 rounded-full bg-white border border-rose-200 px-4 py-1.5 font-semibold text-[#0F172A] hover:border-[#9A7B4F]"
                                                                    >
                                                                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                                                                        Download 19-Column Excel Row (.xlsx)
                                                                    </button>
                                                                </div>
                                                            )}

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                                                <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 space-y-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-bold text-[#0F172A]">Personal Information</span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => goToStep(1)}
                                                                            className="inline-flex items-center gap-1 text-[#9A7B4F] font-semibold hover:underline"
                                                                        >
                                                                            <Edit3 className="w-3 h-3" /> Edit
                                                                        </button>
                                                                    </div>
                                                                    <p className="text-[#1F1D1B] font-medium">
                                                                        {form.firstName} {form.lastName}
                                                                    </p>
                                                                    <p className="text-[#4A453F]">{form.email}</p>
                                                                    <p className="text-[#4A453F]">+91 {form.phone}</p>
                                                                </div>

                                                                <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 space-y-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-bold text-[#0F172A]">Property Information</span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => goToStep(2)}
                                                                            className="inline-flex items-center gap-1 text-[#9A7B4F] font-semibold hover:underline"
                                                                        >
                                                                            <Edit3 className="w-3 h-3" /> Edit
                                                                        </button>
                                                                    </div>
                                                                    <p className="text-[#1F1D1B] font-medium">
                                                                        {form.propertyType} · {form.bedrooms}
                                                                    </p>
                                                                    <p className="text-[#4A453F]">
                                                                        {form.projectLocation} · {form.propertySize}
                                                                    </p>
                                                                    <p className="text-[#4A453F]">{form.possessionStatus}</p>
                                                                </div>

                                                                <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 space-y-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-bold text-[#0F172A]">Estimated Budget</span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => goToStep(3)}
                                                                            className="inline-flex items-center gap-1 text-[#9A7B4F] font-semibold hover:underline"
                                                                        >
                                                                            <Edit3 className="w-3 h-3" /> Edit
                                                                        </button>
                                                                    </div>
                                                                    <p className="text-[#0F172A] font-serif text-lg font-semibold">
                                                                        {form.estimatedBudget}
                                                                    </p>
                                                                </div>

                                                                <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 space-y-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-bold text-[#0F172A]">
                                                                            Interior Design Preferences
                                                                        </span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => goToStep(4)}
                                                                            className="inline-flex items-center gap-1 text-[#9A7B4F] font-semibold hover:underline"
                                                                        >
                                                                            <Edit3 className="w-3 h-3" /> Edit
                                                                        </button>
                                                                    </div>
                                                                    <p className="text-[#1F1D1B] font-medium">
                                                                        {form.interiorRequirements.join(', ')}
                                                                    </p>
                                                                    <p className="text-[#4A453F]">
                                                                        Style: {form.preferredStyle} · Start: {form.expectedStartDate}
                                                                    </p>
                                                                </div>

                                                                <div className="sm:col-span-2 rounded-2xl border border-[#EAE2D6] bg-white p-4 space-y-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-bold text-[#0F172A]">
                                                                            Additional Requirements
                                                                        </span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => goToStep(5)}
                                                                            className="inline-flex items-center gap-1 text-[#9A7B4F] font-semibold hover:underline"
                                                                        >
                                                                            <Edit3 className="w-3 h-3" /> Edit
                                                                        </button>
                                                                    </div>
                                                                    <p className="text-[#4A453F]">
                                                                        {form.additionalRequirements || 'No additional notes added.'}
                                                                    </p>
                                                                    <p className="text-[#4A453F]">
                                                                        Preferred Contact: {form.preferredContactMethod} ({form.preferredContactTime})
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </motion.div>
                                            </AnimatePresence>
                                        )}
                                    </div>

                                    {/* Footer Controls */}
                                    {!excelResult?.verified && (
                                        <div className="flex items-center justify-between border-t border-[#EAE2D6] bg-white px-6 sm:px-8 py-4 shrink-0">
                                            {step > 1 ? (
                                                <button
                                                    type="button"
                                                    onClick={handleBack}
                                                    disabled={submitting}
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D9CEBD] px-5 py-2.5 text-xs font-semibold text-[#1F1D1B] hover:border-[#0F172A] transition"
                                                >
                                                    <ArrowLeft className="w-3.5 h-3.5" />
                                                    Back
                                                </button>
                                            ) : (
                                                <span className="text-[11px] text-[#9C8E7D]">
                                                    Your progress is preserved across steps
                                                </span>
                                            )}

                                            {step < 6 ? (
                                                <button
                                                    type="button"
                                                    onClick={handleContinue}
                                                    className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
                                                >
                                                    Continue
                                                    <ArrowRight className="w-4 h-4" />
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={handleFinalSubmit}
                                                    disabled={submitting}
                                                    className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-8 py-3 text-xs font-semibold uppercase tracking-widest text-[#C9A978] border border-[#C9A978]/40 shadow-md hover:bg-[#1E293B] disabled:opacity-60 transition"
                                                >
                                                    {submitting ? (
                                                        <>
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                            Submitting...
                                                        </>
                                                    ) : (
                                                        <>
                                                            Submit My Enquiry
                                                            <ArrowRight className="w-4 h-4" />
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    {/* Discard Confirmation Overlay */}
                                    <AnimatePresence>
                                        {showDiscardConfirm && (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="absolute inset-0 z-20 flex items-center justify-center bg-[#0F172A]/65 backdrop-blur-sm p-6"
                                            >
                                                <div className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl border border-[#D9CEBD] space-y-4">
                                                    <h4 className="font-serif text-2xl font-semibold text-[#0F172A]">
                                                        Discard Entered Details?
                                                    </h4>
                                                    <p className="text-xs leading-relaxed text-[#4A453F]">
                                                        You have already entered consultation details. Closing now will discard your unsaved progress unless you keep editing.
                                                    </p>
                                                    <div className="flex justify-end gap-2.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowDiscardConfirm(false)}
                                                            className="rounded-full border border-[#D9CEBD] px-4 py-2 text-xs font-semibold text-[#1F1D1B] hover:bg-[#F4EFE6]"
                                                        >
                                                            Keep Editing
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={handleForceClose}
                                                            className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                                                        >
                                                            Discard &amp; Close
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                </motion.div>
            )}
                </AnimatePresence>
            );
};

