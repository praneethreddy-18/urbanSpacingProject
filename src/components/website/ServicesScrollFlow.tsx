import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MessageCircle,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { InteriorService } from '@/types';
import { SafeImage } from '@/components/common/SafeImage';
import { LUXURY_EASE, RevealBlock } from '@/components/common/MotionReveal';

interface FlowServiceStepProps {
  service: InteriorService;
  index: number;
  isActive: boolean;
  onBecomeActive: (idx: number) => void;
  registerNode: (idx: number, el: HTMLDivElement | null) => void;
  onBookConsultation: () => void;
}

const FlowServiceStep: React.FC<FlowServiceStepProps> = ({
  service,
  index,
  isActive,
  onBecomeActive,
  registerNode,
  onBookConsultation,
}) => {
  const stepRef = useRef<HTMLDivElement>(null);
  const inCenterBand = useInView(stepRef, {
    margin: '-36% 0px -36% 0px',
    amount: 'some',
  });

  useEffect(() => {
    if (inCenterBand) {
      onBecomeActive(index);
    }
  }, [inCenterBand, index, onBecomeActive]);

  const setRefs = (el: HTMLDivElement | null) => {
    (stepRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    registerNode(index, el);
  };

  return (
    <motion.div
      ref={setRefs}
      initial={{ opacity: 0.28, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 'some', margin: '-50px 0px -50px 0px' }}
      transition={{ duration: 0.9, ease: LUXURY_EASE }}
      className="relative pl-10 sm:pl-14 pb-16 last:pb-4"
    >
      {/* Timeline Node Dot */}
      <motion.span
        animate={{
          scale: isActive ? 1.25 : 0.9,
          backgroundColor: isActive ? '#C9A978' : '#2E2A26',
          borderColor: isActive ? '#FAF8F5' : '#6A5E50',
        }}
        transition={{ duration: 0.5, ease: LUXURY_EASE }}
        className="absolute left-[7px] sm:left-[11px] top-2 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 shadow-md"
      />

      <div
        className={`rounded-[1.75rem] border p-6 sm:p-8 transition-all duration-700 ${
          isActive
            ? 'border-[#C9A978]/65 bg-white/[0.06] shadow-2xl'
            : 'border-white/10 bg-white/[0.02] opacity-70 hover:opacity-95'
        }`}
      >
        {/* Mobile Image Preview */}
        <div className="lg:hidden relative mb-5 h-52 overflow-hidden rounded-2xl border border-white/10">
          <SafeImage
            src={service.heroImage}
            alt={service.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/80 via-transparent to-transparent" />
          <span className="absolute bottom-3 left-3 rounded-full bg-[#1F1D1B]/80 px-3 py-1 font-mono text-[10px] text-[#C9A978]">
            0{index + 1} · {service.startingBudget}
          </span>
        </div>

        {/* Service Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs tracking-[0.22em] text-[#C9A978]">
            DISCIPLINE 0{index + 1}
          </span>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A978]/35 bg-[#C9A978]/10 px-3 py-1 text-[#C9A978]">
              <Wallet className="w-3 h-3" />
              {service.startingBudget}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-[#EAE2D6]">
              <Clock className="w-3 h-3 text-[#C9A978]" />
              {service.typicalTimeline}
            </span>
          </div>
        </div>

        <h3 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-white">
          {service.name}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-[#C9A978]">{service.shortTagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-[#D9CEBD]/90">
          {service.description}
        </p>

        {/* Complete Service Breakdown: Design Features + Client Benefits */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-white/10 pt-5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A978] mb-2.5">
              Design &amp; Technical Specifications
            </div>
            <ul className="space-y-2">
              {service.designFeatures.map((feat, idx) => (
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
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300 mb-2.5">
              Key Client Benefits
            </div>
            <ul className="space-y-2">
              {service.benefits.map((benefit, idx) => (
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

        {/* Service Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
          <Link
            to={`/services/${service.slug}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#B08D57] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#1F1D1B] hover:bg-[#C9A978] transition"
          >
            Explore {service.name}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={onBookConsultation}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/10 transition"
          >
            Consult For This Space
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export const ServicesScrollFlow: React.FC = () => {
  const { services, openWhatsAppModal, openJourneyModal } = useApp();
  const activeServices = services.filter((s) => s.isActive);
  const [activeIndex, setActiveIndex] = useState(0);

  const flowContainerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { scrollYProgress } = useScroll({
    target: flowContainerRef,
    offset: ['start 30%', 'end 75%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 22,
    restDelta: 0.001,
  });

  const registerNode = (idx: number, el: HTMLDivElement | null) => {
    nodeRefs.current[idx] = el;
  };

  const scrollToService = (idx: number) => {
    setActiveIndex(idx);
    const el = nodeRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const currentService = activeServices[activeIndex] || activeServices[0];

  return (
    <section className="bg-[#1F1D1B] text-[#FAF8F5] py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A978]">
              Guided Service Flow
            </span>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium">
              Every Discipline, Unfolded As You Scroll
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D9CEBD]/85 leading-relaxed">
              Move smoothly through all {activeServices.length} core design disciplines—from Floor Plans and Furniture Layouts to 3D Visualisations, Production Drawings, and False Ceiling Designs.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 rounded-full border border-[#C9A978]/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#C9A978] hover:bg-[#C9A978] hover:text-[#1F1D1B] transition self-start"
          >
            View All Services
            <ArrowRight className="w-4 h-4" />
          </Link>
        </RevealBlock>

        <div ref={flowContainerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Scroll-Driven Flow Timeline */}
          <div className="lg:col-span-7 relative">
            {/* Static Track Line */}
            <div className="absolute left-[14px] sm:left-[18px] top-3 bottom-8 w-[2px] bg-white/10" />
            {/* Animated Gold Scroll Progress Beam */}
            <motion.div
              style={{ scaleY: smoothProgress }}
              className="absolute left-[14px] sm:left-[18px] top-3 bottom-8 w-[2px] origin-top bg-gradient-to-b from-[#C9A978] via-[#EAE2D6] to-[#9A7B4F]"
            />

            <div>
              {activeServices.map((srv, idx) => (
                <FlowServiceStep
                  key={srv.id}
                  service={srv}
                  index={idx}
                  isActive={idx === activeIndex}
                  onBecomeActive={setActiveIndex}
                  registerNode={registerNode}
                  onBookConsultation={openJourneyModal}
                />
              ))}
            </div>
          </div>

          {/* Right Column: Sticky Live Visual Stage (Desktop) */}
          {currentService && (
            <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-[2rem] border border-[#C9A978]/35 bg-[#2A2622] shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9A978]">
                    Live Service Spotlight
                  </span>
                  <span className="font-mono text-xs text-[#D9CEBD]">
                    0{activeIndex + 1} / 0{activeServices.length}
                  </span>
                </div>

                {/* Crossfading Main Visual */}
                <div className="relative h-80 overflow-hidden bg-[#1F1D1B]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentService.id}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.75, ease: LUXURY_EASE }}
                      className="h-full w-full"
                    >
                      <SafeImage
                        src={currentService.heroImage}
                        alt={currentService.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2A2622] via-transparent to-transparent" />
                    </motion.div>
                  </AnimatePresence>

                  <div className="absolute bottom-4 left-6 right-6">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#C9A978]">
                      {currentService.startingBudget} · {currentService.typicalTimeline}
                    </div>
                    <h3 className="font-serif text-3xl font-medium text-white mt-0.5">
                      {currentService.name}
                    </h3>
                  </div>
                </div>

                {/* Mini Gallery Thumbnails */}
                {currentService.gallery.length > 0 && (
                  <div className="grid grid-cols-3 gap-2.5 px-6 pt-4">
                    {currentService.gallery.slice(0, 3).map((img, i) => (
                      <div
                        key={`${currentService.id}-${i}`}
                        className="h-20 overflow-hidden rounded-xl border border-white/10"
                      >
                        <SafeImage
                          src={img}
                          alt={`${currentService.name} detail ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick-Jump Step Pills */}
                <div className="px-6 pt-5 pb-6 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {activeServices.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => scrollToService(idx)}
                        className={`rounded-full px-3 py-1 text-[10px] font-semibold transition border ${
                          idx === activeIndex
                            ? 'border-[#C9A978] bg-[#C9A978] text-[#1F1D1B]'
                            : 'border-white/15 bg-white/5 text-[#D9CEBD] hover:border-[#C9A978]/60'
                        }`}
                      >
                        0{idx + 1} · {s.name}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsAppModal({
                          pageTitle: currentService.name,
                          pagePath: `/services/${currentService.slug}`,
                          contextType: 'service',
                          contextName: currentService.name,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-xs font-semibold text-white hover:bg-[#1EBE5D] transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp About {currentService.name.split(' ')[0]}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
