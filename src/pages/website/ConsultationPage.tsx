import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { ConsultationForm } from '@/components/forms/ConsultationForm';
import { RevealBlock } from '@/components/common/MotionReveal';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';

export const ConsultationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get('service') || 'Full Home Interiors';
  const projectParam = searchParams.get('project');

  const { trackEvent } = useApp();
  usePageTracking('Book a Consultation', '/book-consultation');

  useEffect(() => {
    trackEvent({
      eventType: 'consultation_opened',
      pageName: 'Book a Consultation',
      pagePath: '/book-consultation',
      title: 'Opened Consultation Booking Page',
      details: projectParam
        ? `Pre-filled inspiration: ${projectParam}`
        : `Pre-selected service: ${serviceParam}`,
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const defaultDesc = projectParam
    ? `I loved your "${projectParam}" project and would like to explore a similar aesthetic and specification for my property.`
    : '';

  return (
    <div className="bg-[#FAF8F5]">
      <section className="border-b border-[#EAE2D6] bg-[#F4EFE6] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            <Sparkles className="w-3.5 h-3.5" />
            Private Architectural Session
          </span>
          <h1 className="mt-2 font-serif text-4xl sm:text-6xl font-medium text-[#1F1D1B]">
            Book a Free Design Consultation
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#4A453F]">
            Meet with our principal interior architect to review your floor plan, explore material palettes, and receive an itemized budget roadmap.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <RevealBlock className="lg:col-span-8">
          <ConsultationForm defaultService={serviceParam} defaultDescription={defaultDesc} />
        </RevealBlock>

        <RevealBlock delay={0.08} className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl border border-[#EAE2D6] bg-white p-7 shadow-card space-y-5">
            <h3 className="font-serif text-2xl font-semibold text-[#1F1D1B]">
              What Happens Next?
            </h3>
            <ul className="space-y-4 text-sm text-[#4A453F]">
              {[
                {
                  title: '1. Instant Lead Sync',
                  desc: 'Your project brief is immediately assigned to a dedicated senior designer.',
                },
                {
                  title: '2. Floor Plan & Budget Audit',
                  desc: 'We prepare spatial layout ideas and preliminary finish tiers tailored to your budget.',
                },
                {
                  title: '3. Studio / Site Walkthrough',
                  desc: 'Inspect Italian marble, German kitchen hardware, and veneer samples at our studio.',
                },
              ].map((step) => (
                <li key={step.title} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#1F1D1B]">{step.title}</div>
                    <p className="text-xs text-[#4A453F] mt-0.5">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-[#1F1D1B] p-7 text-[#FAF8F5] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C9A978]">
              <ShieldCheck className="w-4 h-4" />
              Zero-Obligation Session
            </div>
            <p className="text-sm text-[#D9CEBD] leading-relaxed">
              Your consultation includes a complimentary spatial feasibility review and transparent timeline projection—with no pressure to commit on day one.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-[#C9A978]">
              <Compass className="w-4 h-4" />
              <span>Available in Hyderabad, Secunderabad, Karimnagar & Warangal</span>
            </div>
          </div>
        </RevealBlock>
      </section>

      <FloatingWhatsAppButton
        pageTitle="Book a Consultation"
        pagePath="/book-consultation"
        contextType="consultation"
      />
    </div>
  );
};
