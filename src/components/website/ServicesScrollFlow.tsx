import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageCircle,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SafeImage } from '@/components/common/SafeImage';
import { LUXURY_EASE, RevealBlock } from '@/components/common/MotionReveal';

export const ServicesScrollFlow: React.FC = () => {
  const { services, openWhatsAppModal, openJourneyModal } = useApp();
  const activeServices = services.filter((s) => s.isActive);
  const [activeIndex, setActiveIndex] = useState(0);

  const currentService = activeServices[activeIndex] || activeServices[0];
  if (!currentService) return null;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + activeServices.length) % activeServices.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % activeServices.length);

  return (
    <section className="bg-[#1F1D1B] text-[#FAF8F5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Compact Section Header */}
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A978]">
              Guided Service Flow
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-medium">
              {activeServices.length} Core Disciplines, One Seamless Flow
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#D9CEBD]/85 leading-relaxed">
              Select any stage below to explore deliverables, timelines, and specifications—without endless scrolling.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 rounded-full border border-[#C9A978]/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#C9A978] hover:bg-[#C9A978] hover:text-[#1F1D1B] transition self-start shrink-0"
          >
            View All Services
            <ArrowRight className="w-4 h-4" />
          </Link>
        </RevealBlock>

        {/* Mobile Horizontal Pill Selector (< lg) */}
        <div
          role="tablist"
          aria-label="Design disciplines"
          className="lg:hidden -mx-4 px-4 mb-6 flex gap-2 overflow-x-auto pb-2 no-scrollbar"
        >
          {activeServices.map((srv, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={srv.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'border-[#C9A978] bg-[#C9A978] text-[#1F1D1B] shadow-sm'
                    : 'border-white/15 bg-white/[0.04] text-[#D9CEBD] hover:border-[#C9A978]/50'
                }`}
              >
                <span className="font-mono text-[10px] opacity-80">0{idx + 1}</span>
                <span>{srv.name}</span>
              </button>
            );
          })}
        </div>

        {/* Main Compact 2-Column Interactive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Desktop Left Column: Clean 5-Step Selector */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between gap-2.5">
            <div className="space-y-2.5">
              {activeServices.map((srv, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full text-left rounded-2xl border px-5 py-4 transition-all duration-300 flex items-center justify-between gap-4 ${
                      isActive
                        ? 'border-[#C9A978] bg-white/[0.08] shadow-lg'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#C9A978] text-[#1F1D1B]'
                            : 'border border-white/15 text-[#C9A978]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-serif text-lg font-medium text-white truncate">
                          {srv.name}
                        </div>
                        <div className="text-xs text-[#D9CEBD]/75 truncate">
                          {srv.shortTagline}
                        </div>
                      </div>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isActive ? 'text-[#C9A978] translate-x-0.5' : 'text-white/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Step Counter & Prev/Next Controls */}
            <div className="mt-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3">
              <span className="font-mono text-xs text-[#D9CEBD]/80">
                STAGE <span className="text-[#C9A978] font-semibold">0{activeIndex + 1}</span> / 0{activeServices.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous service"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#FAF8F5] hover:border-[#C9A978] hover:text-[#C9A978] transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next service"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#FAF8F5] hover:border-[#C9A978] hover:text-[#C9A978] transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Active Discipline Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentService.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="h-full rounded-[1.75rem] border border-[#C9A978]/35 bg-white/[0.04] overflow-hidden shadow-2xl flex flex-col"
              >
                {/* Visual Banner */}
                <div className="relative aspect-[16/9] sm:aspect-[21/10] overflow-hidden bg-[#141210]">
                  <SafeImage
                    src={currentService.heroImage}
                    alt={currentService.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F1D1B] via-[#1F1D1B]/25 to-transparent" />

                  <div className="absolute top-3.5 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#1F1D1B]/85 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#C9A978] border border-[#C9A978]/35 backdrop-blur-md">
                      DISCIPLINE 0{activeIndex + 1}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1F1D1B]/85 border border-[#C9A978]/35 px-3 py-1 text-[#C9A978] backdrop-blur-md">
                        <Wallet className="w-3 h-3" />
                        {currentService.startingBudget}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1F1D1B]/85 border border-white/15 px-3 py-1 text-[#EAE2D6] backdrop-blur-md">
                        <Clock className="w-3 h-3 text-[#C9A978]" />
                        {currentService.typicalTimeline}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-medium text-white">
                      {currentService.name}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#C9A978]">
                      {currentService.shortTagline}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#D9CEBD]/90">
                      {currentService.description}
                    </p>

                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/10 pt-4">
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A978] mb-2">
                          Key Deliverables
                        </div>
                        <ul className="space-y-1.5">
                          {currentService.designFeatures.slice(0, 3).map((feat, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#EAE2D6]/90"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-[#C9A978] shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300 mb-2">
                          Client Benefits
                        </div>
                        <ul className="space-y-1.5">
                          {currentService.benefits.slice(0, 3).map((benefit, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#EAE2D6]/90"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to={`/services/${currentService.slug}`}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#C9A978] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#1F1D1B] hover:bg-[#FAF8F5] transition"
                    >
                      Explore {currentService.name}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={openJourneyModal}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/10 transition"
                    >
                      Consult For This Space
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsAppModal({
                          pageTitle: 'Guided Service Flow',
                          pagePath: '/',
                          contextType: 'service',
                          contextName: currentService.name,
                        })
                      }
                      aria-label={`WhatsApp inquiry for ${currentService.name}`}
                      className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500 hover:text-white transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
